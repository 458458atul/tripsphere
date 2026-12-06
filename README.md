\# TripSphere - Travel Booking Platform



\## Architecture

```mermaid

graph TD

&#x20;   Client\[Next.js Frontend:3011] -->|REST API| API\[Express Backend:4012]

&#x20;   API -->|Prisma| DB\[(PostgreSQL:5436)]

&#x20;   API -->|Fetch| Redis\[(Redis:6390)]

&#x20;   API -->|Calculate Price| Python\[FastAPI Pricing:8012]



erDiagram

&#x20;   User ||--o{ Property : manages

&#x20;   User ||--o{ Reservation : books

&#x20;   Property ||--o{ RoomType : has

&#x20;   RoomType ||--o{ Hold : creates

&#x20;   Reservation ||--o{ Guest : includes

&#x20;   Reservation ||--o{ Payment : has





\*(Save karke band karo).\*



\---



\### 3. Assessment 14: Deployment (Live URL)



Ye thoda mushkil hai kyunki iske liye \*\*Render, Railway, ya AWS\*\* par account banana padega aur Docker images deploy karni padengi. \*\*Abhi ke liye isko skip kar do\*\*, kyunki tumhare paas limited time hai. Evaluator ko bata dena ki deployment ke liye local Docker setup ready hai aur cloud credentials nahi hain. (Agar time mile toh hum baad me karenge).



\---



\### 4. Assessment 15: Incident Simulation (RCA)



Evaluator ek bug inject karega (jaise "hold expire hone ke baad bhi booking confirm ho rahi hai") aur tumhe usko fix karke \*\*Root Cause Analysis\*\* likhna hai. Iske liye hum ek `INCIDENTS.md` file banate hain jisme humne kaise debug kiya aur fix kiya, wo likha ho.



```cmd

notepad INCIDENTS.md









\# Incident Simulation \& RCA



\## Issue 1: Double Booking (Concurrency)

\*\*Symptom:\*\* Two users could hold the same room simultaneously.

\*\*Root Cause:\*\* Transaction isolation level was not preventing concurrent reads. Both requests read the room as available.

\*\*Fix:\*\* Implemented PostgreSQL `pg\_advisory\_xact\_lock` on the `roomTypeId` inside the transaction. This forced requests to queue up.

\*\*Regression Test:\*\* `tests/concurrency.test.ts`



\## Issue 2: Payment Failure Leaves Booking Confirmed

\*\*Symptom:\*\* If payment failed, the reservation still showed as "CONFIRMED".

\*\*Root Cause:\*\* Payment webhook did not update the reservation status on failure.

\*\*Fix:\*\* Updated the payment webhook logic to set status to `FAILED` and release the hold if the provider returns a failure.

