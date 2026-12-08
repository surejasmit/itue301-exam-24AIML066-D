import MultiplaneScrollHero from './MultiplaneScrollHero';

// Three SwiftParcel scenes, each assembled from 6 aligned 1600x900 SVG depth planes
const SWIFTPARCEL_SCENES = [
  {
    title: 'SwiftParcel',
    subtitle: 'Book a parcel in seconds. Track it every step of the way.',
    description: 'a SwiftParcel delivery van in front of a sorting hub',
    focus: '55% 50%',
    phoneFocus: '68% 50%',
    planes: [
      {
        src: '/planes/scene1-1-sky.svg',
        name: 'Sky',
        alt: 'A SwiftParcel delivery van in front of a sorting hub',
      },
      { src: '/planes/scene1-2-skyline.svg', name: 'Distant skyline' },
      { src: '/planes/scene1-3-buildings.svg', name: 'City buildings' },
      { src: '/planes/scene1-4-hub.svg', name: 'Sorting hub warehouse' },
      { src: '/planes/scene1-5-van.svg', name: 'Delivery van on the road' },
      { src: '/planes/scene1-6-parcels.svg', name: 'Parcels' },
    ],
  },
  {
    title: 'In Transit',
    subtitle: 'From booked to out-for-delivery, one status at a time.',
    description: 'a courier truck carrying parcels across Mumbai, Pune, Ahmedabad, and Vadodara',
    focus: '52% 50%',
    phoneFocus: '58% 50%',
    planes: [
      {
        src: '/planes/scene2-1-sky.svg',
        name: 'Dusk sky',
        alt: 'A SwiftParcel freight truck moving along a highway beneath a route map of Mumbai, Pune, Ahmedabad, and Vadodara',
      },
      { src: '/planes/scene2-2-highway.svg', name: 'Highway' },
      {
        src: '/planes/scene2-3-routemap.svg',
        name: 'Route map with pins (Mumbai, Pune, Ahmedabad, Vadodara)',
      },
      { src: '/planes/scene2-4-truck.svg', name: 'Delivery truck' },
      { src: '/planes/scene2-5-markings.svg', name: 'Road markings' },
      { src: '/planes/scene2-6-parcels.svg', name: 'Moving parcels' },
    ],
  },
  {
    title: 'Delivered',
    subtitle: 'Your parcel, at your door.',
    description: 'a delivery agent standing beside a front porch with a delivered parcel on the doormat',
    focus: '50% 50%',
    phoneFocus: '54% 50%',
    planes: [
      {
        src: '/planes/scene3-1-sky.svg',
        name: 'Morning sky',
        alt: 'A SwiftParcel delivery agent beside a porch with a parcel box marked with a green delivered tick on the doormat',
      },
      { src: '/planes/scene3-2-houses.svg', name: 'Neighbourhood houses' },
      { src: '/planes/scene3-3-porch.svg', name: 'Front door and porch' },
      { src: '/planes/scene3-4-agent.svg', name: 'Delivery agent figure' },
      { src: '/planes/scene3-5-doormat.svg', name: 'Doormat' },
      { src: '/planes/scene3-6-parcel.svg', name: 'Parcel box with a green delivered tick' },
    ],
  },
];

/**
 * SwiftParcel landing hero powered by MultiplaneScrollHero.
 */
export default function SwiftParcelHero() {
  return (
    <MultiplaneScrollHero
      scenes={SWIFTPARCEL_SCENES}
      eyebrow="SwiftParcel · Courier Booking & Tracking"
      scrollLength={3.2}
      showTitles
      showDepthStops
      motion="system"
    />
  );
}
