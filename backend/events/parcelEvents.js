// Import Node's built-in EventEmitter class
const EventEmitter = require('events');

// Create a custom emitter class for SwiftParcel domain events
class ParcelEventEmitter extends EventEmitter {}

// Export a single shared emitter instance across the backend
const parcelEmitter = new ParcelEventEmitter();

module.exports = parcelEmitter;
