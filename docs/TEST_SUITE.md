# Braid Boss Production Test Suite

This document outlines 40 high-priority test cases for the Braid Boss braiding marketplace.

## 1. Customer Booking Flow

### TEST CASE #1: Standard Booking with Full Payment
- **Role:** Customer
- **Scenario:** Booking a "Boho Knotless" service with immediate full payment.
- **Input:** Select "Boho Knotless" ($200), June 15th @ 10:00 AM, No Deposit.
- **Expected Output:** Modal confirms selection; toast "Booking request sent!"; redirected to success page.
- **Database Result:** `bookings` record created: `status: "pending"`, `totalPrice: 200`, `depositPaid: false`.
- **Payment Result:** Stripe Checkout session for $200.
- **Edge Cases:** Slot taken by another user during the 30-second checkout window.
- **Pass/Fail Criteria:** Pass if Firestore record exists and Stripe URL is valid.

### TEST CASE #2: Booking with Partial Deposit
- **Role:** Customer
- **Scenario:** Client pays only the $50 deposit to secure the spot.
- **Input:** Select "Box Braids" ($150), toggle "Pay Deposit Only", select $50.
- **Expected Output:** Toast: "Booking request sent! Platform Fee included in deposit."
- **Database Result:** `bookings` record: `depositPaid: true`, `depositAmount: 50`.
- **Payment Result:** Stripe Intent for $50. Platform fee (15% of $150) deducted from transfer.
- **Edge Cases:** Minimum deposit check (must be >= platform fee).
- **Pass/Fail Criteria:** Pass if Stripe processes $50 and Firestore reflects deposit status.

### TEST CASE #3: Multi-item Booking (Service + Product)
- **Role:** Customer
- **Scenario:** Adding recommended hair products to a service booking.
- **Input:** "Cornrows" ($80) + "Edge Control" ($18).
- **Expected Output:** Modal displays total as $98; checkout bundle created.
- **Database Result:** `bookings` record has `productIds: ["edge_ctrl_01"]`, `totalPrice: 98`.
- **Payment Result:** Stripe session with two line items (Service and Product).
- **Edge Cases:** Product goes out of stock during the booking process.
- **Pass/Fail Criteria:** Pass if final payment matches sum of service and products.

### TEST CASE #4: Canceling Service (Refund Policy)
- **Role:** Customer
- **Scenario:** Canceling a confirmed appointment 48 hours in advance.
- **Input:** Click "Cancel Appointment" in Dashboard for Booking #ID_789.
- **Expected Output:** Status changes to "Cancelled"; Toast: "Refund initiated according to policy."
- **Database Result:** `status` field updated to `"cancelled"`.
- **Payment Result:** Stripe refund issued for total minus platform fee (policy dependent).
- **Edge Cases:** Canceling less than 24 hours before (No refund scenario).
- **Pass/Fail Criteria:** Pass if dashboard status updates and refund event logs in Stripe.

### TEST CASE #5: Selecting Appointment Time (Conflict Check)
- **Role:** Customer
- **Scenario:** Choosing a slot that was just filled.
- **Input:** Select "02:00 PM" slot on June 10.
- **Expected Output:** "Error: This slot is no longer available. Please pick another time."
- **Database Result:** No new record created; existing booking verified.
- **Payment Result:** N/A.
- **Edge Cases:** Two users on the same page for 10 minutes then clicking simultaneously.
- **Pass/Fail Criteria:** Pass if system rejects the second booking request for the same slot.

### TEST CASE #6: Leaving a Review & Tip
- **Role:** Customer
- **Scenario:** Completing a service and providing feedback + tip.
- **Input:** Rating: 5 stars, Review: "Amazing!", Tip: $20.
- **Expected Output:** Review posted to Braider Profile; Tip added to transaction.
- **Database Result:** New `reviews` record; `braiders` doc `rating` recalculated.
- **Payment Result:** Stripe `transfer` for the tip amount to braider connect account.
- **Edge Cases:** Leaving a negative review with a high tip (unusual behavior).
- **Pass/Fail Criteria:** Pass if review count increments and total payout includes tip.

### TEST CASE #7: Favorite Braider Profile
- **Role:** Customer
- **Scenario:** Saving a braider for quick access later.
- **Input:** Click "Heart" icon on Braider Profile page.
- **Expected Output:** Heart turns red; notification: "Added to your favorites."
- **Database Result:** `favorites` collection updated for the user.
- **Payment Result:** N/A.
- **Edge Cases:** Toggling favorite state rapidly (debounce check).
- **Pass/Fail Criteria:** Pass if the braider appears in the customer's Profile "Favorites" tab.

### TEST CASE #8: Messaging via Booking Assistant
- **Role:** Customer
- **Scenario:** Asking about hair requirements before a specific service.
- **Input:** "Do I need to bring my own hair for the Butterfly Locs?" in Chat.
- **Expected Output:** AI or Braider responds; message persists in thread.
- **Database Result:** `chats` record created with `senderId` and `timestamp`.
- **Payment Result:** N/A.
- **Edge Cases:** Sending message after a booking has been cancelled.
- **Pass/Fail Criteria:** Pass if message is visible in both Customer and Braider dashboards.

### TEST CASE #9: Profile Data Update (Allergy Info)
- **Role:** Customer
- **Scenario:** Updating hair health notes/allergies for the braider.
- **Input:** Bio: "Allergic to certain synthetic hair fibers."
- **Expected Output:** Info saved; visible to braider during booking.
- **Database Result:** `users` document updated in Firestore.
- **Payment Result:** N/A.
- **Edge Cases:** Entering extremely long bio (max length check).
- **Pass/Fail Criteria:** Pass if new data persists after page refresh.

### TEST CASE #10: Multi-Braider Search (Filtering)
- **Role:** Customer
- **Scenario:** Finding a braider by specific style and price range.
- **Input:** Filter: "Knotless Braids", Max Price: "$250", Location: "Brooklyn".
- **Expected Output:** List shows matches with correct availability for the weekend.
- **Database Result:** Query of `braiders` and `services` collections.
- **Payment Result:** N/A.
- **Edge Cases:** No matches found (Empty state check).
- **Pass/Fail Criteria:** Pass if results are accurately filtered by all three parameters.

## 2. Stripe Payment Logic

### TEST CASE #11: 15% Platform Fee Deduction
- **Role:** Marketplace Admin
- **Scenario:** Verifying platform cut from a standard booking.
- **Input:** $100 service payment.
- **Expected Output:** Braider receives $85; Braid Boss receives $15.
- **Database Result:** `payouts` log record created for record keeping.
- **Payment Result:** Stripe `application_fee_amount` set to 1500 (cents).
- **Edge Cases:** Rounding errors for odd amounts (e.g., $99.99).
- **Pass/Fail Criteria:** Pass if exactly 15% is routed to the platform account.

### TEST CASE #12: Deposit Payout Logic
- **Role:** Braider
- **Scenario:** Receiving funds from a deposit-only booking.
- **Input:** $200 service, $50 deposit paid.
- **Expected Output:** Braider sees ~$20 in "Pending Balance" ($50 - commission).
- **Database Result:** `bookings.depositPaid` is `true`.
- **Payment Result:** $50 processed; Connect transfer initiated for net amount.
- **Edge Cases:** Deposit is less than the platform fee (system should block).
- **Pass/Fail Criteria:** Pass if commission is calculated on the *total* service price even during deposit.

### TEST CASE #13: Tiered Pricing Calculation (Elite Braider)
- **Role:** Braider
- **Scenario:** Elite braiders taking a lower 10% fee.
- **Input:** $200 service for an Elite Braider.
- **Expected Output:** Braider receives $180 ($20 fee).
- **Database Result:** `braiders.feeTier` verified as `0.10`.
- **Payment Result:** Correct `application_fee_amount` passed to Stripe API.
- **Edge Cases:** Braider downgraded from Elite mid-checkout.
- **Pass/Fail Criteria:** Pass if fee matches current `feeTier` state in Firestore.

### TEST CASE #14: Refund Fee Handling
- **Role:** Admin
- **Scenario:** Processing a refund for a failed service.
- **Input:** Refund $100.
- **Expected Output:** Customer gets $100 back.
- **Database Result:** `bookings.status` set to `"refunded"`.
- **Payment Result:** Stripe `Refund` call; platform account covers original fee if policy states so.
- **Edge Cases:** Partial refund (50%).
- **Pass/Fail Criteria:** Pass if funds are debited back from Braider Connect account.

### TEST CASE #15: Failed Payment (Stripe Insufficient Funds)
- **Role:** Customer
- **Scenario:** Card declined at checkout.
- **Input:** Enter card with no funds.
- **Expected Output:** "Payment failed. Please use another card."
- **Database Result:** Booking record remains in `"pending_payment"` or is deleted.
- **Payment Result:** Stripe Error `card_declined`.
- **Edge Cases:** User closes browser during error message.
- **Pass/Fail Criteria:** Pass if no appointment is confirmed for a failed payment.

### TEST CASE #16: Duplicate Deposit Prevention
- **Role:** Security/Admin
- **Scenario:** User refreshes checkout page multiple times.
- **Input:** Multiple clicks on "Pay" button.
- **Expected Output:** Only one charge processed.
- **Database Result:** Check for existing booking ID before processing.
- **Payment Result:** Stripe `idempotency-key` used to prevent duplicates.
- **Edge Cases:** Two different browser tabs open to the same session.
- **Pass/Fail Criteria:** Pass if only a single transaction appears in Stripe logs.

### TEST CASE #17: Payout Delay (7-Day Rolling)
- **Role:** Braider
- **Scenario:** Checking when funds will be available in bank.
- **Input:** View "Earnings" dashboard.
- **Expected Output:** "Funds available in 3 days."
- **Database Result:** `payoutDate` field in `payouts` collection.
- **Payment Result:** Stripe rolling payout schedule verified.
- **Edge Cases:** Bank holidays causing delays.
- **Pass/Fail Criteria:** Pass if UI reflects the 7-day maturation period accurately.

### TEST CASE #18: Overcharged Fee Correction
- **Role:** Admin
- **Scenario:** Manually correcting a fee error.
- **Input:** Adjust Fee from 15% to 10% for a specific transaction.
- **Expected Output:** $5 credited to Braider's "Available Balance".
- **Database Result:** Transaction log updated with adjustment.
- **Payment Result:** Stripe `Transfer` from Platform to Connected account.
- **Edge Cases:** Transaction is older than 60 days.
- **Pass/Fail Criteria:** Pass if Braider's balance reflects the credit within 24 hours.

### TEST CASE #19: Invalid Stripe Connect Account State
- **Role:** Braider
- **Scenario:** Braider restricted by Stripe for missing ID documents.
- **Input:** Try to accept a booking.
- **Expected Output:** "Error: Please complete your Stripe onboarding to accept new bookings."
- **Database Result:** `stripeAccountStatus` is `"restricted"`.
- **Payment Result:** API blocks charge request for this specific `destination`.
- **Edge Cases:** Customer already on the payment page when account is restricted.
- **Pass/Fail Criteria:** Pass if system prevents bookings for non-payout-ready braiders.

### TEST CASE #20: Currency Conversion Handling
- **Role:** Customer
- **Scenario:** International client booking a local US braider.
- **Input:** Paying with GBP card for $200 USD service.
- **Expected Output:** Amount converted correctly by Stripe.
- **Database Result:** Booking stored in USD (base currency).
- **Payment Result:** Stripe handles FX; payout to braider is in USD.
- **Edge Cases:** Large FX fluctuation during the 10-minute session.
- **Pass/Fail Criteria:** Pass if the Braider receives the exact USD amount minus fixed fee.

## 3. AI Feature Tests

### TEST CASE #21: AI Trend Report Generation
- **Role:** Marketplace Admin
- **Scenario:** Generating a monthly report for trending styles in New York.
- **Input:** "Identify the top 3 growing styles in NYC for May."
- **Expected Output:** "1. Boho Knotless (+40%), 2. Fulani (+15%), 3. Locs (+5%)."
- **Database Result:** AI scans `bookings` collection for aggregate growth.
- **Payment Result:** N/A.
- **Edge Cases:** Low search volume in smaller cities.
- **Pass/Fail Criteria:** Pass if report matches raw query data from Firestore.

### TEST CASE #22: AI-Generated Service Descriptions
- **Role:** Braider
- **Scenario:** Creating a professional description from a service name.
- **Input:** Style: "Butterfly Locs", Price: $250. Click "AI Description".
- **Expected Output:** "Beautiful, messy-chic butterfly locs for a natural look. Includes treatment."
- **Database Result:** Service record updated with generated text.
- **Payment Result:** N/A.
- **Edge Cases:** Generating duplicate descriptions for similar services.
- **Pass/Fail Criteria:** Pass if text is coherent, relevant, and includes provided price/style context.

### TEST CASE #23: AI Price Recommendations
- **Role:** Braider
- **Scenario:** Pricing a new "Stitched Braids" service.
- **Input:** "Price my Stitched Braids service in Harlem."
- **Expected Output:** "Competitors average $145. We recommend $140-$160."
- **Database Result:** AI analyzes `braiders` and `services` in the 5-mile radius.
- **Payment Result:** N/A.
- **Edge Cases:** No competitors found (system should state "Market data limited").
- **Pass/Fail Criteria:** Pass if recommendation is within +/- 15% of market average.

### TEST CASE #24: AI Customer Support Agent (Refund FAQ)
- **Role:** Customer
- **Scenario:** Asking about the refund policy.
- **Input:** "How do I get my money back for a reschedule?"
- **Expected Output:** "Reschedules are free if done 48hr before. Click here to reschedule."
- **Database Result:** N/A.
- **Payment Result:** N/A.
- **Edge Cases:** User using highly aggressive or non-English language.
- **Pass/Fail Criteria:** Pass if response accurately cites the `terms_and_conditions`.

### TEST CASE #25: AI Booking Assistant (Slot Suggester)
- **Role:** Customer
- **Scenario:** Finding a 4-hour window on a specific weekend.
- **Input:** "Find me a Saturday slot for Knotless braids."
- **Expected Output:** "I found a 4-hour slot at 9:00 AM with Stylist Jane. Book now?"
- **Database Result:** AI parses `availability` objects for the requested service `duration`.
- **Payment Result:** N/A.
- **Edge Cases:** Stylist has two 2-hour slots separated by a lunch break (should NOT recommend).
- **Pass/Fail Criteria:** Pass if recommended slot is actually available in Firestore.

### TEST CASE #26: Game/Event Styles (Raiders-inspired)
- **Role:** Customer
- **Scenario:** Searching for styles for a specific team event.
- **Input:** "I'm going to the Raiders game, what should I do?"
- **Expected Output:** "Check out these Silver & Black ombre styles. [List of items]"
- **Database Result:** Search term "Raiders" mapped to "Black/Silver" metadata tag.
- **Payment Result:** N/A.
- **Edge Cases:** Obscure event/team name.
- **Pass/Fail Criteria:** Pass if result list includes relevant colored styles or tagged braiders.

### TEST CASE #27: AI-Native "Outfit Match" Recommendation
- **Role:** Customer
- **Scenario:** Choosing a hairstyle based on a wedding guest dress.
- **Input:** Upload photo of a floral formal dress.
- **Expected Output:** "This dress pairs perfectly with a Sleek High Pony or Goddess Braids. Here are top stylists..."
- **Database Result:** Image classification tags (Formal/Floral) matched to Service categories.
- **Payment Result:** N/A.
- **Edge Cases:** Poor lighting in the photo.
- **Pass/Fail Criteria:** Pass if recommendations follow "Formal" vs "Bohemian" logic consistently.

### TEST CASE #28: AI Fraud Detection (Account Patterns)
- **Role:** Admin / AI Agent
- **Scenario:** Detecting a braider with multiple suspicious cancellations.
- **Input:** High frequency of "Emergency Canceled" bookings.
- **Expected Output:** "Alert: Braider ID_505 flagged for inconsistent fulfillment. Review initiated."
- **Database Result:** `braiders.healthScore` decremented.
- **Payment Result:** Payouts paused pending review.
- **Edge Cases:** Legitimate streak of bad luck/emergencies.
- **Pass/Fail Criteria:** Pass if admin receives a notification for the outlier behavior.

### TEST CASE #29: AI Financial Intelligence (Runway Projection)
- **Role:** Braider
- **Scenario:** Projecting monthly earnings.
- **Input:** "How much will I make next month?"
- **Expected Output:** "Based on current bookings and growth, you're projected to earn $4,500 (+8%)."
- **Database Result:** Regression analysis on `bookings` history.
- **Payment Result:** N/A.
- **Edge Cases:** Highly seasonal fluctuations (e.g. Back to school month).
- **Pass/Fail Criteria:** Pass if projection logic accounts for trend coefficients.

### TEST CASE #30: AI Photo Optimization (Portfolio Advice)
- **Role:** Braider
- **Scenario:** Improving portfolio quality.
- **Input:** Upload 5 photos for gallery.
- **Expected Output:** "Photo #2 is blurry. Photo #4 is too dark. Increase brightness for more bookings."
- **Database Result:** Image metadata analysis.
- **Payment Result:** N/A.
- **Edge Cases:** Highly artistic "dark" shots (false flags).
- **Pass/Fail Criteria:** Pass if advice correctly identifies low-contrast/blurry uploads.

## 4. Admin & Security Tests

### TEST CASE #31: Unauthorized Admin Dashboard Access
- **Role:** Customer / Attacker
- **Scenario:** Directly pathing to `/admin` to see revenue.
- **Input:** URL: `braidboss.app/admin`.
- **Expected Output:** Redirect to Login/Home; Toast: "Action Unauthorized."
- **Database Result:** Security rules block `read` access for `roles != 'admin'`.
- **Payment Result:** N/A.
- **Edge Cases:** Manipulating JWT in LocalStorage.
- **Pass/Fail Criteria:** Pass if no admin data is rendered in the UI.

### TEST CASE #32: Braider Approval Workflow
- **Role:** Admin
- **Scenario:** Manual vetting of a new braider applicant.
- **Input:** Click "Approve Braider" after reviewing portfolio.
- **Expected Output:** Braider status -> `"verified"`; email notification sent.
- **Database Result:** `users.isVerified` set to `true` in Firestore.
- **Payment Result:** Connect account "Payout" capability enabled.
- **Edge Cases:** Rejecting with reason (e.g. "Blurry photos").
- **Pass/Fail Criteria:** Pass if the Braider now appears in public search results.

### TEST CASE #33: Featured Listing Placement
- **Role:** Admin
- **Scenario:** Pinning a top stylist to the Homepage.
- **Input:** Add Braider ID to "Featured" list in Admin UI.
- **Expected Output:** Braider appears in "Top Rated" section of Landing page.
- **Database Result:** `metadata.featuredBraiders` array updated.
- **Payment Result:** N/A.
- **Edge Cases:** Removing a braider who is currently featured.
- **Pass/Fail Criteria:** Pass if UI updates for all users globally within 60s (Cache check).

### TEST CASE #34: Duplicate Deposit Detection (Same ID)
- **Role:** Security
- **Scenario:** Customer attempts to double-book same slot via two devices.
- **Input:** Click "Confirm" twice within 500ms.
- **Expected Output:** "Booking already exists for this slot."
- **Database Result:** Transaction locking on the slot ID.
- **Payment Result:** Stripe transaction 1 succeeds, transaction 2 is cancelled before charge.
- **Edge Cases:** Different credit cards used.
- **Pass/Fail Criteria:** Pass if only one confirmed booking exists for that specific `slotKey`.

### TEST CASE #35: Fraud Detection (Fake Bookings)
- **Role:** Security / Admin
- **Scenario:** Detecting a cluster of 50 bookings from one IP.
- **Input:** 50 bookings in 5 minutes via script.
- **Expected Output:** IP banned; active bookings flagged for verification.
- **Database Result:** `security_logs` record created.
- **Payment Result:** Stripes `Charge` calls blocked by system.
- **Edge Cases:** Large family booking multiple slots for an event.
- **Pass/Fail Criteria:** Pass if rate limiter triggers after 5 bookings per IP per minute.

### TEST CASE #36: Invalid Stripe Account Verification
- **Role:** Braider
- **Scenario:** Linking a bank account that doesn't match the ID.
- **Input:** Stripe Connect Onboarding mismatched data.
- **Expected Output:** Stripe Error: "Identity verification failed."
- **Database Result:** `stripe_status` stays `"incomplete"`.
- **Payment Result:** Payouts disabled.
- **Edge Cases:** Braider using a business partner's ID.
- **Pass/Fail Criteria:** Pass if the system blocks "Bookable" status until Stripe verifies.

### TEST CASE #37: Mobile Responsive Navigation (iPhone Mini)
- **Role:** Mobile UX
- **Scenario:** Accessing secondary menu on 320px wide screen.
- **Input:** Open Sidebar on iPhone SE/Mini.
- **Expected Output:** All 12 nav items are visible and clickable without overlap.
- **Database Result:** N/A.
- **Payment Result:** N/A.
- **Edge Cases:** Landscape mode on small phones.
- **Pass/Fail Criteria:** Pass if no horizontal scrolling is required.

### TEST CASE #38: Image Upload Failure (Graceful degradation)
- **Role:** Mobile UX
- **Scenario:** Uploading 5 and one fails due to network.
- **Input:** 5 images; disconnect 3G midway.
- **Expected Output:** "4 uploaded, 1 failed. Retry?"
- **Database Result:** Partial success; no corrupted records.
- **Payment Result:** N/A.
- **Edge Cases:** Reconnecting while the "Retry" button is visible.
- **Pass/Fail Criteria:** Pass if the 4 successful images are visible in the gallery.

### TEST CASE #39: Cross-Site Scripting (XSS) Prevention
- **Role:** Security
- **Scenario:** Injecting `<script>` into a Service Description.
- **Input:** Description: `<script>alert('hacked')</script> Boho Braids`.
- **Expected Output:** Plain text: `Boho Braids` (Script sanitized).
- **Database Result:** Sanitized string stored in DB.
- **Payment Result:** N/A.
- **Edge Cases:** Encoded scripts (`&lt;script&gt;`).
- **Pass/Fail Criteria:** Pass if no alert pops up when an admin/client views the service.

### TEST CASE #40: Account Deletion (Right to be Forgotten)
- **Role:** Admin / Security
- **Scenario:** Customer requests account closure.
- **Input:** Click "Delete My Account".
- **Expected Output:** "Account scheduled for deletion. Data anonymized in 30 days."
- **Database Result:** `users` document removed; `bookings` PII fields (name/email) nulled.
- **Payment Result:** N/A.
- **Edge Cases:** Deleting account while having active pending bookings (should block).
- **Pass/Fail Criteria:** Pass if personal data is unreachable after the operation.
