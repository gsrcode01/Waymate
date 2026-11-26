"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { waymateApi, WaymateApiError } from "@/lib/waymate-api";
import styles from "./trips.module.css";

type TripStatus = "draft" | "published" | "paused";
type TravelMode = "train" | "bus" | "car" | "plane" | "cycling" | "walking" | "other";
type DateFlexibility = "fixed" | "plus_minus_1_day" | "plus_minus_3_days" | "departure_week";
type CompanionshipPurpose = "journey" | "destination" | "both";

type Trip = {
  id: string;
  status: TripStatus;
  origin: string;
  destination: string;
  departureDate: string;
  departureTime: string;
  dateFlexibility: DateFlexibility;
  travelMode: TravelMode;
  companionshipPurpose: CompanionshipPurpose;
  waypoints: string[];
  languages: string[];
  interests: string[];
  notes: string;
  createdAt: string;
  updatedAt: string;
};

type TripForm = Omit<Trip, "id" | "createdAt" | "updatedAt" | "status">;

const emptyForm: TripForm = {
  origin: "",
  destination: "",
  departureDate: "",
  departureTime: "",
  dateFlexibility: "plus_minus_1_day",
  travelMode: "train",
  companionshipPurpose: "both",
  waypoints: [],
  languages: [],
  interests: [],
  notes: ""
};

const modes: { value: TravelMode; label: string; symbol: string }[] = [
  { value: "train", label: "Rail / train", symbol: "↗" },
  { value: "bus", label: "Bus / coach", symbol: "▤" },
  { value: "car", label: "Road trip", symbol: "⌁" },
  { value: "walking", label: "Walking / trek", symbol: "⌖" }
];

function localToday() {
  const date = new Date();
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 10);
}

function fromTrip(trip: Trip): TripForm {
  const { id: _id, status: _status, createdAt: _createdAt, updatedAt: _updatedAt, ...form } = trip;
  return form;
}

function humanize(value: string) {
  return value.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function tripPurpose(value: CompanionshipPurpose) {
  if (value === "journey") return "Journey companion";
  if (value === "destination") return "Destination companion";
  return "Journey & destination";
}

export default function TripsPage() {
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [trips, setTrips] = useState<Trip[]>([]);
  const [form, setForm] = useState<TripForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [languagesText, setLanguagesText] = useState("");
  const [interestsText, setInterestsText] = useState("");
  const [waypointsText, setWaypointsText] = useState("");

  async function loadTrips() {
    const result = await waymateApi<{ trips: Trip[] }>("/trips/mine");
    setTrips(result.trips);
  }

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const session = await waymateApi<{ authenticated: boolean }>("/auth/session");
        if (!active) return;
        setAuthenticated(session.authenticated);
        if (session.authenticated) {
          try {
            await loadTrips();
          } catch (caught) {
            if (active) setError(caught instanceof WaymateApiError ? caught.message : "We couldn’t load your trips.");
          }
        }
      } catch (caught) {
        if (active) {
          setAuthenticated(false);
          if (!(caught instanceof WaymateApiError && caught.status === 401)) setError(caught instanceof Error ? caught.message : "We couldn’t load your account.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => { active = false; };
  }, []);

  function resetForm() {
    setForm(emptyForm);
    setLanguagesText("");
    setInterestsText("");
    setWaypointsText("");
    setEditingId(null);
  }

  function editTrip(trip: Trip) {
    setForm(fromTrip(trip));
    setLanguagesText(trip.languages.join(", "));
    setInterestsText(trip.interests.join(", "));
    setWaypointsText(trip.waypoints.join("\n"));
    setEditingId(trip.id);
    setError("");
    setNotice("");
    document.getElementById("trip-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function saveTrip(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const status = (submitter?.value || "draft") as TripStatus;
    const payload = {
      ...form,
      status,
      waypoints: waypointsText.split("\n").map((entry) => entry.trim()).filter(Boolean),
      languages: languagesText.split(",").map((entry) => entry.trim()).filter(Boolean),
      interests: interestsText.split(",").map((entry) => entry.trim()).filter(Boolean)
    };

    setBusy(true);
    try {
      if (editingId) {
        await waymateApi(`/trips/${editingId}`, { method: "PATCH", body: JSON.stringify(payload) });
        setNotice(status === "published" ? "Your route is published." : status === "paused" ? "Your route is paused." : "Your draft is saved.");
      } else {
        await waymateApi("/trips", { method: "POST", body: JSON.stringify(payload) });
        setNotice(status === "published" ? "Your route is published." : "Your draft is saved.");
      }
      await loadTrips();
      resetForm();
    } catch (caught) {
      setError(caught instanceof WaymateApiError ? caught.message : "We couldn’t save this route. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function changeStatus(trip: Trip) {
    const status: TripStatus = trip.status === "paused" ? "published" : "paused";
    setError("");
    setNotice("");
    try {
      await waymateApi(`/trips/${trip.id}`, {
        method: "PATCH",
        body: JSON.stringify({ ...fromTrip(trip), status })
      });
      await loadTrips();
      setNotice(status === "paused" ? "Your route is paused." : "Your route is published again.");
    } catch (caught) {
      setError(caught instanceof WaymateApiError ? caught.message : "We couldn’t update this route.");
    }
  }

  async function deleteTrip(trip: Trip) {
    if (!window.confirm(`Delete the route from ${trip.origin} to ${trip.destination}?`)) return;
    setError("");
    setNotice("");
    try {
      await waymateApi(`/trips/${trip.id}`, { method: "DELETE" });
      if (editingId === trip.id) resetForm();
      await loadTrips();
      setNotice("The route has been deleted.");
    } catch (caught) {
      setError(caught instanceof WaymateApiError ? caught.message : "We couldn’t delete this route.");
    }
  }

  const setField = <K extends keyof TripForm>(key: K, value: TripForm[K]) => setForm((current) => ({ ...current, [key]: value }));
  const currentStatus = trips.find((trip) => trip.id === editingId)?.status || "draft";

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div className={styles.brandGroup}>
          <Link href="/" className={styles.brand} aria-label="Waymate home"><span className={styles.brandMark} aria-hidden="true"><i /><i /><i /></span>Waymate</Link>
          <span className={styles.adultBadge}>Adult expeditions · 18+</span>
        </div>
        <nav className={styles.nav} aria-label="Account navigation"><Link href="/">Home</Link><a className={styles.activeNav} href="#my-trips">My trips</a><Link href="/login">Account</Link></nav>
      </header>

      <div className={styles.shell}>
        <section className={styles.pageHeading}>
          <div>
            <div className={styles.kicker}><span className={styles.dot} /> EXPEDITION DISPATCH <span className={styles.slash}>/</span> ROUTE MANIFEST</div>
            <h1>{editingId ? "Edit your travel corridor" : "Register your travel corridor"}</h1>
            <p>Share a planned route to find adult travel companions. Use public hubs and stations, never a home address.</p>
          </div>
          <span className={styles.headingSeal}>WAYMATE<br />FIELD NOTES</span>
        </section>

        {loading ? <div className={styles.loading}>Loading your account…</div> : authenticated === false ? <section className={styles.gate}>
          <span className={styles.number}>01</span><div><h2>Sign in to plan a trip</h2><p>Trip manifests are private to your account until you choose to publish them.</p></div>
          <div className={styles.gateActions}><Link className={styles.primaryButton} href="/login">Log in</Link><Link className={styles.secondaryButton} href="/signup">Create account</Link></div>
        </section> : <>
          {error && <p className={styles.messageError} role="alert">{error}</p>}
          {notice && <p className={styles.messageSuccess} role="status">{notice}</p>}
          <div className={styles.workspace}>
            <form id="trip-form" className={styles.formColumn} onSubmit={saveTrip}>
              <section className={styles.panel}>
                <div className={styles.sectionTitle}><span className={styles.number}>01</span><div><h2>Corridor &amp; schedule</h2><p>Choose broad departure and arrival hubs and the day you plan to leave.</p></div><span className={styles.sectionTag}>ROUTE BASICS</span></div>
                <label className={styles.field}><span>Starting corridor hub <small>TRANSIT NODE</small></span><input required minLength={2} maxLength={100} value={form.origin} onChange={(event) => setField("origin", event.target.value)} placeholder="e.g. Kyoto Station, Japan" /><small className={styles.helper}>Use a public station or broad regional area. Don’t enter a residential address.</small></label>
                <label className={styles.field}><span>Terminal destination hub <small>FINAL DESTINATION</small></span><input required minLength={2} maxLength={100} value={form.destination} onChange={(event) => setField("destination", event.target.value)} placeholder="e.g. Osaka Station, Japan" /></label>
                <div className={styles.twoFields}>
                  <label className={styles.field}><span>Target departure date</span><input required type="date" min={editingId ? undefined : localToday()} value={form.departureDate} onChange={(event) => setField("departureDate", event.target.value)} /></label>
                  <label className={styles.field}><span>Local departure time <small>OPTIONAL</small></span><input type="time" value={form.departureTime} onChange={(event) => setField("departureTime", event.target.value)} /><small className={styles.helper}>Approximate time at your starting hub.</small></label>
                </div>
                <label className={styles.field}><span>Scheduling flexibility</span><select value={form.dateFlexibility} onChange={(event) => setField("dateFlexibility", event.target.value as DateFlexibility)}><option value="fixed">Fixed date</option><option value="plus_minus_1_day">Within 1 day</option><option value="plus_minus_3_days">Within 3 days</option><option value="departure_week">Flexible within the week</option></select></label>
                <fieldset className={styles.modeField}><legend>Primary travel mode</legend><div className={styles.modeGrid}>{modes.map((mode) => <label key={mode.value} className={`${styles.modeCard} ${form.travelMode === mode.value ? styles.modeSelected : ""}`}><input type="radio" name="travelMode" value={mode.value} checked={form.travelMode === mode.value} onChange={() => setField("travelMode", mode.value)} /><span className={styles.modeSymbol}>{mode.symbol}</span><span>{mode.label}</span></label>)}</div><label className={styles.otherMode}>Another mode<select value={form.travelMode} onChange={(event) => setField("travelMode", event.target.value as TravelMode)}><option value="train">Rail / train</option><option value="bus">Bus / coach</option><option value="car">Road trip</option><option value="plane">Plane</option><option value="cycling">Cycling</option><option value="walking">Walking / trekking</option><option value="other">Other</option></select></label></fieldset>
              </section>

              <section className={styles.panel}>
                <div className={styles.sectionTitle}><span className={styles.number}>02</span><div><h2>Companionship scope</h2><p>Set the kind of company you’re looking for along the way.</p></div><span className={styles.sectionTag}>YOUR INTENT</span></div>
                <fieldset className={styles.purposeField}><legend>Looking for a companion for…</legend><div className={styles.purposeGrid}>{([
                  ["journey", "Journey companion", "Share the route and travel time."],
                  ["destination", "At the destination", "Explore after you arrive."],
                  ["both", "Both", "Meet along the way and at arrival."]
                ] as [CompanionshipPurpose, string, string][]).map(([value, label, description]) => <label key={value} className={`${styles.purposeCard} ${form.companionshipPurpose === value ? styles.purposeSelected : ""}`}><input type="radio" name="purpose" value={value} checked={form.companionshipPurpose === value} onChange={() => setField("companionshipPurpose", value)} /><span className={styles.radioMark} /><strong>{label}</strong><small>{description}</small></label>)}</div></fieldset>
              </section>

              <section className={styles.panel}>
                <div className={styles.sectionTitle}><span className={styles.number}>03</span><div><h2>Route segments &amp; waypoints</h2><p>Add public stations or stops between your start and destination.</p></div><span className={styles.sectionTag}>OPTIONAL</span></div>
                <label className={styles.field}><span>Intermediate stations / waypoints <small>ONE PER LINE · UP TO 8</small></span><textarea rows={4} maxLength={824} value={waypointsText} onChange={(event) => setWaypointsText(event.target.value)} placeholder={"Interlaken Ost\nBrig Junction"} /></label>
                <div className={styles.waypointPreview}><span className={styles.routeNode}>01</span><span>{form.origin || "Starting hub"}</span><span className={styles.routeLine} />{waypointsText.split("\n").map((waypoint, index) => waypoint.trim() && <span key={`${waypoint}-${index}`} className={styles.waypointChip}><span className={styles.routeNode}>{String(index + 2).padStart(2, "0")}</span>{waypoint.trim()}</span>)}<span className={styles.routeNode}>{String(waypointsText.split("\n").filter((waypoint) => waypoint.trim()).length + 2).padStart(2, "0")}</span><span>{form.destination || "Destination hub"}</span></div>
              </section>

              <section className={styles.panel}>
                <div className={styles.sectionTitle}><span className={styles.number}>04</span><div><h2>Field focus &amp; notes</h2><p>Share a few details that help companions understand the trip.</p></div><span className={styles.sectionTag}>OPTIONAL</span></div>
                <label className={styles.field}><span>Comfortable communication languages</span><input value={languagesText} onChange={(event) => setLanguagesText(event.target.value)} placeholder="English, Hindi" /><small className={styles.helper}>Separate languages with commas.</small></label>
                <label className={styles.field}><span>Companion focus / interests</span><input value={interestsText} onChange={(event) => setInterestsText(event.target.value)} placeholder="Food, architecture, hiking" /><small className={styles.helper}>Separate interests with commas.</small></label>
                <label className={styles.field}><span>Brief expedition notes <small>{form.notes.length}/240</small></span><textarea rows={4} maxLength={240} value={form.notes} onChange={(event) => setField("notes", event.target.value)} placeholder="What would you like a potential companion to know?" /></label>
              </section>

              <div className={styles.formActions}>
                {editingId && <button type="button" className={styles.textButton} onClick={resetForm}>Cancel editing</button>}
                <button type="submit" name="status" value="draft" disabled={busy} className={styles.secondaryButton}>{busy ? "Saving…" : "Save draft"}</button>
                <button type="submit" name="status" value="published" disabled={busy} className={styles.primaryButton}>{busy ? "Saving…" : editingId ? "Save & publish" : "Publish route manifest"}<span aria-hidden="true">↗</span></button>
              </div>
            </form>

            <aside className={styles.sideColumn}>
              <section className={styles.previewPanel}>
                <div className={styles.panelLabel}><span>⌑</span> CARTOGRAPHIC CORRIDOR PREVIEW</div>
                <div className={styles.mapPreview} aria-label="Illustrative route corridor, not a live map">
                  <div className={`${styles.contour} ${styles.contourOne}`} /><div className={`${styles.contour} ${styles.contourTwo}`} /><div className={`${styles.contour} ${styles.contourThree}`} />
                  <div className={styles.mapFrom}><i />{form.origin || "STARTING HUB"}</div><svg className={styles.dottedRoute} viewBox="0 0 400 220" aria-hidden="true"><path d="M32 34 C 120 36, 98 146, 196 126 S 270 202, 360 174" /></svg><div className={styles.mapTo}><i />{form.destination || "DESTINATION HUB"}</div>
                  <div className={styles.mapStamp}>PLANNED<br />ROUTE</div>
                </div>
                <div className={styles.privacyCard}><span className={styles.privacyIcon}>◇</span><div><strong>Approximate corridor privacy</strong><p>Use public transit hubs only. Waymate doesn’t need a home address or precise location to describe your planned route.</p></div></div>
              </section>

              <section className={styles.statusPanel}>
                <div className={styles.panelLabel}>MANIFEST LIFECYCLE STATUS <span className={styles.statusPill}>{editingId ? humanize(currentStatus) : "NEW DRAFT"}</span></div>
                <div className={styles.statusTrack}>{(["draft", "published", "paused"] as TripStatus[]).map((status) => <span key={status} className={currentStatus === status ? styles.statusTrackActive : ""}>{humanize(status)}</span>)}</div>
                <p>{editingId ? "Choose Save draft or Save & publish to update this route." : "Save privately as a draft or publish it for future discovery."}</p>
              </section>

              <section className={styles.charterCard}><span>✳ INDEPENDENT TRAVEL · PEER CONNECTION</span><p>A route listing is an introduction between adults, not a booking or commitment. Travelers arrange transport and accommodation independently.</p></section>
            </aside>
          </div>

          <section id="my-trips" className={styles.myTrips}>
            <div className={styles.listHeading}><div><span className={styles.kicker}>YOUR JOURNEYS</span><h2>My route manifests</h2></div><span className={styles.tripCount}>{trips.length} {trips.length === 1 ? "ROUTE" : "ROUTES"}</span></div>
            {trips.length === 0 ? <div className={styles.emptyState}><span className={styles.emptyMark}>↗</span><h3>Your first route starts here.</h3><p>Fill in a corridor above, then save it as a draft or publish it.</p></div> : <div className={styles.tripList}>{trips.map((trip) => <article className={styles.tripCard} key={trip.id}>
              <div className={styles.tripCardTop}><span className={`${styles.statusBadge} ${styles[`status_${trip.status}`]}`}>{humanize(trip.status)}</span><span className={styles.dateText}>{new Date(`${trip.departureDate}T12:00:00`).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })}</span></div>
              <h3>{trip.origin} <span aria-hidden="true">→</span> {trip.destination}</h3>
              <div className={styles.tripMeta}><span>{humanize(trip.travelMode)}</span><span>{tripPurpose(trip.companionshipPurpose)}</span><span>{humanize(trip.dateFlexibility)}</span></div>
              {trip.notes && <p className={styles.tripNotes}>{trip.notes}</p>}
              <div className={styles.tripActions}><button type="button" onClick={() => editTrip(trip)}>Edit manifest</button>{trip.status !== "draft" && <button type="button" onClick={() => void changeStatus(trip)}>{trip.status === "paused" ? "Publish again" : "Pause route"}</button>}<button type="button" className={styles.deleteButton} onClick={() => void deleteTrip(trip)}>Delete</button></div>
            </article>)}</div>}
          </section>
        </>}
      </div>

      <footer className={styles.footer}><div><Link href="/" className={styles.brand}>Waymate</Link><p>People first. Plans together.</p></div><div><strong>COMPANIONSHIP-ONLY PEER STANDARD</strong><p>Adults 18+. Route plans show approximate public areas. They are not transport bookings or guarantees of safety.</p></div></footer>
    </main>
  );
}
