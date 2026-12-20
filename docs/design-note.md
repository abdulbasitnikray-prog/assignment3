# Design note: Assignment 3

**User/problem:** a traveller in Islamabad who wants personal, saved trip plans, and an admin who keeps the destination data current.
**WDLC:** Plan (accounts, roles, MERN) > Analyse (who can do what; data model change from SQL to documents) > Design (collections, REST routes, component tree) > Implement (Express + Mongoose, React + Vite) > Test (22 Jest/Supertest tests, manual UI) > Deploy/maintain (env-based config, seed script).
**Browser (React):** forms and instant conflict feedback, filters, token handling, all rendering (React escapes text).
**Server (Express + MongoDB):** authentication, authorization, validation, persistence, authoritative planning rules, aggregation for the dashboard.
**Flow:** React component > `api.js` fetch with bearer token > Express route > auth middleware > validation > Mongoose > JSON > component state (loading, empty, success, error).
**Component tree:** App > TripBuilder (form, itinerary, summary) · Destinations > DestinationCard · SavedTrips · Dashboard · AdminDestinations · Auth; shared Status and Alerts.
