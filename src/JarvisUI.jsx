import { useState, useEffect, useRef } from "react";
import "./JarvisUI.css";

export default function JarvisUI() {
  const [progress, setProgress] = useState(0);
  const [location, setLocation] = useState("Detecting...");
  const [coords, setCoords] = useState(null);
  const [cameraReady, setCameraReady] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const videoRef = useRef();

  // Boot Loading
  useEffect(() => {
    let interval = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          clearInterval(interval);
          return 100;
        }
        return p + 1;
      });
    }, 40);
    return () => clearInterval(interval);
  }, []);

  // Location Detection
  useEffect(() => {
    if (!navigator.geolocation) {
      setLocation("Not Supported");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        setCoords({ latitude, longitude });

        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
          );
          const data = await res.json();

          setLocation(data.address.road || data.address.suburb || "Unknown Area");
        } catch {
          setLocation("Error Fetching Address");
        }
      },
      () => setLocation("Permission Denied")
    );
  }, []);

  // Camera state delay
  useEffect(() => {
    setTimeout(() => setCameraReady(true), 2000);
  }, []);

  // Activate Camera
  const activateCamera = async () => {
    setCameraActive(true);
    const stream = await navigator.mediaDevices.getUserMedia({ video: true });
    videoRef.current.srcObject = stream;
  };

  return (
    <div className="jarvis-container">

      {/* LEFT PANEL */}
      <div className="panel left-panel">
        <h2>SYSTEM STATUS</h2>
        <p>Status: <span className="online">Online</span></p>
        <p>Power: 53%</p>
        <p>Network: Online</p>

        <h3>SENSORS</h3>
        <p>CPU: --%</p>
        <p>Memory: -- MB</p>
        <p>
          Camera: 
          {!cameraReady && <span> Checking…</span>}
          {cameraReady && !cameraActive && (
            <span className="clickable" onClick={activateCamera}>
              Click to Activate
            </span>
          )}
          {cameraActive && <span> Active</span>}
        </p>
      </div>

      {/* CENTER PANEL — ARC REACTOR */}
      <div className="center-panel">
        <div className="arc-reactor">
          <div className="reactor-core"></div>
        </div>

        <div className="boot-text">
          {progress < 100 ? (
            <>
              <div className="boot-bar">
                <div className="boot-fill" style={{ width: progress + "%" }} />
              </div>
              <p>{progress}%</p>
            </>
          ) : (
            <p className="online-text">ALL SYSTEMS ONLINE</p>
          )}
        </div>
      </div>

      {/* RIGHT PANEL */}
      <div className="panel right-panel">
        <h2>AI CORE</h2>
        <p>Uptime: 0h 1m</p>
        <p>OS: --</p>

        <h3>LOCATION</h3>
        <p>{location}</p>
        {coords && (
          <p>
            {coords.latitude.toFixed(4)}, {coords.longitude.toFixed(4)}
          </p>
        )}

        <h3>CAMERA FEED</h3>
        {cameraActive ? (
          <video ref={videoRef} autoPlay playsInline className="camera-feed" />
        ) : (
          <div className="camera-box">Inactive</div>
        )}
      </div>
    </div>
  );
}
