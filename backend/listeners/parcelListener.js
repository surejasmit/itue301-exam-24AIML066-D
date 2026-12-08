// Import the shared parcel event emitter
const parcelEmitter = require('../events/parcelEvents');

/**
 * Registers event listeners for parcel lifecycle events.
 * Called once when the server starts.
 */
const registerParcelListeners = () => {
  // Listener triggered whenever a new parcel is booked
  parcelEmitter.on('parcel:booked', (parcel) => {
    console.log(
      `[Event] Parcel booked -> Tracking ID: ${parcel.trackingId}, Destination: ${parcel.destinationCity}`
    );
  });

  // Listener triggered whenever a parcel's delivery status changes
  parcelEmitter.on('parcel:statusUpdated', ({ trackingId, status }) => {
    console.log(
      `[Event] Parcel status updated -> Tracking ID: ${trackingId}, New Status: ${status}`
    );
  });
};

module.exports = registerParcelListeners;
