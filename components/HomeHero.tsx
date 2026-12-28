"use client";

import {
  useState,
} from "react";

import Link from "next/link";


import {
  trackEvent,
} from "@/lib/analytics";


/* =========================================================
   Home Hero
========================================================= */

export default function HomeHero() {


  /* =======================================================
     State
  ======================================================= */

  const [
    joinCode,
    setJoinCode,
  ] =
    useState("");


  const [
    joinError,
    setJoinError,
  ] =
    useState("");


  const [
    createError,
    setCreateError,
  ] =
    useState("");


  const [
    busy,
    setBusy,
  ] =
    useState<
      "create" |
      "join" |
      null
    >(null);


  /* =======================================================
     Create Room
  ======================================================= */

  const createRoom =
    async () => {
      setBusy(
        "create"
      );


      setCreateError(
        ""
      );


      setJoinError(
        ""
      );


      try {
        const response =
          await fetch(
            "/api/rooms/create",
            {
              method:
                "POST",
            }
          );


        const data =
          await response.json();


        if (
          !response.ok ||
          !data.ok
        ) {
          throw new Error(
            data.error ||
              "Could not create room."
          );
        }


        /* ===============================================
           GA4

           Do not use "source".

           Keep traffic attribution separate from
           internal CTA / entry point tracking.
        =============================================== */

        trackEvent(
          "create_room",
          {
            entry_point:
              "home_hero",
          }
        );


        /* ===============================================
           HttpOnly Cookie Version

           Token is already stored by the server.
           Never put token into URL.
        =============================================== */

        window.location.assign(
          `/room/${encodeURIComponent(
            data.code
          )}`
        );

      } catch (
        error
      ) {
        setCreateError(
          error instanceof
          Error
            ? error.message
            : "Could not create room."
        );


        setBusy(
          null
        );
      }
    };


  /* =======================================================
     Join Room
  ======================================================= */

  const joinRoom =
    async () => {
      /* ===================================================
         Only validate after user explicitly tries to join.
      =================================================== */

      const normalized =
        joinCode
          .trim()
          .toUpperCase()
          .replace(
            /[^A-Z0-9]/g,
            ""
          )
          .slice(
            0,
            6
          );


      setCreateError(
        ""
      );


      /* ===================================================
         Invalid Length
      =================================================== */

      if (
        normalized.length !==
        6
      ) {
        trackEvent(
          "join_room_failed",
          {
            reason:
              "invalid_length",

            entry_point:
              "home_hero",
          }
        );


        setJoinError(
          "Enter the 6-character room code."
        );


        return;
      }


      setBusy(
        "join"
      );


      setJoinError(
        ""
      );


      try {
        const response =
          await fetch(
            "/api/rooms/join",
            {
              method:
                "POST",

              headers: {
                "Content-Type":
                  "application/json",
              },

              body:
                JSON.stringify({
                  code:
                    normalized,
                }),
            }
          );


        const data =
          await response.json();


        if (
          !response.ok ||
          !data.ok
        ) {
          /* =============================================
             Analytics

             Never send actual room code.
          ============================================= */

          trackEvent(
            "join_room_failed",
            {
              reason:
                response.status ===
                404
                  ? "not_found"
                  : response.status ===
                    410
                    ? "expired"
                    : response.status ===
                      409
                      ? "full_or_race"
                      : "server",

              entry_point:
                "home_hero",
            }
          );


          /* =============================================
             Friendly Error Messages
          ============================================= */

          if (
            response.status ===
            404
          ) {
            throw new Error(
              "Room not found. Check the code and try again."
            );
          }


          if (
            response.status ===
            410
          ) {
            throw new Error(
              "This room has expired. Ask your partner to create a new room."
            );
          }


          if (
            response.status ===
            409
          ) {
            throw new Error(
              "This room is already full or unavailable."
            );
          }


          throw new Error(
            data.error ||
              "Could not join room."
          );
        }


        /* ===============================================
           GA4
        =============================================== */

        trackEvent(
          "join_room_success",
          {
            entry_point:
              "home_hero",
          }
        );


        /* ===============================================
           HttpOnly Cookie Version

           Guest token is already stored by the server.
        =============================================== */

        window.location.assign(
          `/room/${encodeURIComponent(
            data.code
          )}`
        );

      } catch (
        error
      ) {
        setJoinError(
          error instanceof
          Error
            ? error.message
            : "Could not join room."
        );


        setBusy(
          null
        );
      }
    };


  /* =======================================================
     Handle Room Code Input
  ======================================================= */

  const handleCodeChange = (
    value: string
  ) => {
    const normalized =
      value
        .toUpperCase()
        .replace(
          /[^A-Z0-9]/g,
          ""
        )
        .slice(
          0,
          6
        );


    setJoinCode(
      normalized
    );


    /*
     * As soon as user starts correcting the code,
     * remove previous error.
     */

    if (
      joinError
    ) {
      setJoinError(
        ""
      );
    }
  };


  /* =======================================================
     Render
  ======================================================= */

  return (
    <section className="hero">

      <div className="container hero-grid">

        {/* =================================================
            Left Hero
        ================================================= */}

        <div>

          <span className="eyebrow">
            ♥ For long-distance couples
          </span>


          <h1>
            Play together, even{" "}
              <span className="gradient-text">
                miles apart.
            </span>
          </h1>


          <p className="hero-copy">
            Start a private game on two phones. Send your partner the six-character code and choose a game together. No signup or download.
          </p>


          <Link href="#popular" style={{fontWeight:700,textDecoration:"underline"}}>Browse games first ↓</Link>
        </div>
        <div className="room-card">

          {/* ===============================================
              Title
          =============================================== */}

          <div className="room-title">

            <span>
              👥
            </span>

            Play Together

          </div>


          <p className="small-muted" style={{marginBottom:18}}>
            One of you creates the room. The other joins below.
          </p>
          <button
            type="button"
            className="btn-primary"
            onClick={
              createRoom
            }
            disabled={
              busy !== null
            }
          >
            {busy ===
            "create"
              ? "Creating…"
              : "Create a free room →"}
          </button>


          {/* ===============================================
              Create Error
          =============================================== */}

          {createError ? (
            <div
              className="room-error"
              role="alert"
              style={{
                marginTop:
                  "10px",
              }}
            >
              {createError}
            </div>
          ) : null}


          {/* ===============================================
              Existing Room Divider
          =============================================== */}

          <div
            className="divider"
            style={{
              marginTop:
                "18px",
            }}
          >
            Already have a room code?
          </div>


          {/* ===============================================
              Join Room
          =============================================== */}

          <div className="join-row">

            <input
              className="input room-code-input"
              placeholder="Enter room code"
              value={
                joinCode
              }
              onChange={(
                event
              ) =>
                handleCodeChange(
                  event
                    .target
                    .value
                )
              }
              onKeyDown={(
                event
              ) => {
                if (
                  event.key ===
                    "Enter" &&
                  busy ===
                    null
                ) {
                  joinRoom();
                }
              }}
              maxLength={
                6
              }
              autoCapitalize="characters"
              autoComplete="off"
              spellCheck={
                false
              }
              aria-label="Room code"
              aria-invalid={
                joinError
                  ? true
                  : undefined
              }
              aria-describedby={
                joinError
                  ? "room-join-error"
                  : undefined
              }
            />


            <button
              type="button"
              className="btn-secondary"
              onClick={
                joinRoom
              }
              disabled={
                busy !== null
              }
            >
              {busy ===
              "join"
                ? "Checking…"
                : "Join Room"}
            </button>

          </div>


          {/* ===============================================
              Join Error
          =============================================== */}

          {joinError ? (
            <div
              id="room-join-error"
              className="room-error"
              role="alert"
              style={{
                marginTop:
                  "9px",

                fontSize:
                  "0.82rem",
              }}
            >
              {joinError}
            </div>
          ) : null}


          {/* ===============================================
              Privacy / Expiration Note
          =============================================== */}

          <div
            className="micro-copy"
            style={{
              marginTop:
                "12px",
            }}
          >
            🔒 No account needed.
            Rooms expire automatically.
          </div>

        </div>

      </div>

    </section>
  );
}
