// Import the shared ParcelEvents emitter instance
const parcelEvents = require('../events/parcelEvents');

/**
 * Promise wrapper around setTimeout to simulate an async external SMS call.
 */
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Listener for 'parcel-booked' events.
 * Runs asynchronously in the background after the HTTP 201 response is sent.
 */
parcelEvents.on('parcel-booked', async ({ trackingId, destinationCity, email }) => {
  try {
    // Log start timestamp immediately when the event fires
    console.log(`[NOTIFY] start ${new Date().toISOString()} trackingId=${trackingId}`);

    // Simulate a 2-second SMS notification delay without blocking the HTTP response
    await delay(2000);

    // Log completion timestamp and notification details
    console.log(
      `[NOTIFY] done ${new Date().toISOString()} trackingId=${trackingId} destinationCity=${destinationCity} email=${email}`
    );
  } catch (err) {
    // Catch any error so background listener failures never crash the Node process
    console.error(`[NOTIFY] error trackingId=${trackingId}: ${err.message}`);
  }
});
