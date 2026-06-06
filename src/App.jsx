import { useState, useEffect, useRef } from "react";
import { Analytics } from "@vercel/analytics/react";

function FollowMouse() {
  const [enabled, setEnabled] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const wallRefs = useRef([]);
  const buttonRef = useRef(null);
  const [winner, setWinner] = useState(null);
  const [btnPosition, setBtnPosition] = useState({ btnX: 650, btnY: 90 });
  const [btnStage, setBtnStage] = useState(0);

  useEffect(() => {
    const handleMove = (event) => {
      const { clientX, clientY } = event;
      setPosition({ x: clientX, y: clientY });
    };
    if (enabled) {
      window.addEventListener("pointermove", handleMove);
    }

    return () => {
      window.removeEventListener("pointermove", handleMove);
    };
  }, [enabled]);

  useEffect(() => {
    if (btnStage === 1) {
      setBtnPosition({ btnX: 100, btnY: 1 });
    } else if (btnStage === 2) {
      setBtnPosition({ btnX: 88, btnY: 5 });
    }
  }, [btnStage]);

  const restartGame = () => {
    setPosition({ x: 0, y: 0 });
    setWinner(null);
    setEnabled(false);
  };

  const stopMouseTracking = () => {
    setEnabled(false);
  };

  const FailModal = () => {
    const winnerText = winner === false && "You Lost!";
    if (winnerText) {
      stopMouseTracking();
      return (
        <section className="fail-modal">
          <div className="modal-content">
            <h2 className="fail-text">{winnerText}</h2>
            <button onClick={restartGame} className="restart-btn">
              Try Again
            </button>
          </div>
        </section>
      );
    }
    return null;
  };

  const handleNextLevel = () => {
    setPosition({ x: 0, y: 0 });
    setWinner(null);
    setEnabled(false);
    if (btnStage < 2) {
      setBtnStage((prevStage) => prevStage + 1);
    } else {
      setBtnStage(0);
      setBtnPosition({ btnX: 650, btnY: 90 });
    }
  };

  const WinModal = () => {
    if (winner === true) {
      stopMouseTracking();
      return (
        <section className="win-modal">
          <div className="modal-content">
            <h2 className="win-text">Level Complete!</h2>
            <button className="nextLevel-btn" onClick={handleNextLevel}>
              {btnStage < 2 ? "Next Level" : "Play Again"}
            </button>
          </div>
        </section>
      );
    }
    return null;
  };

  useEffect(() => {
    if (enabled && position.x !== 0 && position.y !== 0 && winner === null) {
      if (buttonRef.current) {
        const rect = buttonRef.current.getBoundingClientRect();
        const isCollidedWithButton =
          position.x >= rect.left &&
          position.x <= rect.right &&
          position.y >= rect.top &&
          position.y <= rect.bottom;

        if (isCollidedWithButton) {
          console.log("Button collision detected");
          setWinner(true);
          return;
        }
      }

      let collisionDetected = false;
      wallRefs.current.forEach((ref) => {
        if (ref) {
          const rect = ref.getBoundingClientRect();
          const isCollided =
            position.x >= rect.left &&
            position.x <= rect.right &&
            position.y >= rect.top &&
            position.y <= rect.bottom;

          if (isCollided) {
            collisionDetected = true;
            console.log("Wall collision detected");
          }
        }
      });

      if (collisionDetected) {
        setWinner(false);
      }
    }
  }, [enabled, position, winner]);

  return (
    <>
      <div
        className="mouse-follower-dot"
        style={{
          position: "absolute",
          backgroundColor: "#ff00f0",
          boxShadow: "0 0 10px #ff00f0, 0 0 20px #ff00f0",
          borderRadius: "50%",
          pointerEvents: "none",
          left: -8,
          top: -8,
          width: 16,
          height: 16,
          transform: `translate(${position.x}px, ${position.y}px)`,
          zIndex: 100,
          transition: "transform 0.05s linear",
        }}
      />
      <button className="activate-mouse" onClick={() => setEnabled(!enabled)}>
        {enabled ? "Desactivar" : "Activar"} seguir puntero
      </button>

      <div
        className={`wall-container ${btnStage === 1 ? "stage-1" : ""} ${btnStage === 2 ? "stage-2" : ""}`}
      >
        {["wall-1", "wall-2", "wall-3", "wall-4"].map((className, index) => (
          <div
            key={className}
            ref={(el) => (wallRefs.current[index] = el)}
            className={`${className} `}
          ></div>
        ))}
      </div>

      {winner === false && <FailModal />}
      {winner === true && <WinModal />}

      {btnStage === 1 && (
        <div className="cheat-warning">{`I know you want to cheat, don't...`}</div>
      )}

      <footer>
        <button
          ref={buttonRef}
          className="complete-button"
          style={{
            position: "absolute",
            left: `${btnPosition.btnX}px`,
            top: `${btnPosition.btnY}vh`,
          }}
        >
          Complete!
        </button>
      </footer>
    </>
  );
}

function App() {
  return (
    <main>
      <FollowMouse />
      <Analytics />
    </main>
  );
}

export default App;
