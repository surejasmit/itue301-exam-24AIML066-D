// Import Node's built-in EventEmitter class
const EventEmitter = require('events');

// Custom EventEmitter class for SwiftParcel domain events
class ParcelEvents extends EventEmitter {}

// Export a single shared instance so emitters and listeners share the same bus
module.exports = new ParcelEvents();
