import dynamic from "next/dynamic";

const MapCarsRecorded = dynamic(() => import("./MapCarsManualComponent"), {
  ssr: false,
});

export default MapCarsRecorded;
