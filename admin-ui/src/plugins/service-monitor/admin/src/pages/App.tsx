import React, { useEffect, useState } from "react";

interface HealthStatus {
  [serviceName: string]: { status: string; error?: string };
}

interface ConfigEntry {
  key: string;
  value: string;
}

const API_BASE = "/api/service-monitor";

export function App() {
  const [tab, setTab] = useState<"health" | "config" | "refresh">("health");
  const [health, setHealth] = useState<HealthStatus>({});
  const [config, setConfig] = useState<ConfigEntry[]>([]);
  const [refreshMsg, setRefreshMsg] = useState<string>("");
  const [editValues, setEditValues] = useState<Record<string, string>>({});

  const loadHealth = async () => {
    try {
      const res = await fetch(`${API_BASE}/health`);
      const data = await res.json();
      setHealth(data);
    } catch {
      setHealth({ error: { status: "UNREACHABLE" } });
    }
  };

  const loadConfig = async () => {
    try {
      const res = await fetch(`${API_BASE}/config`);
      const data: ConfigEntry[] = await res.json();
      setConfig(data);
      const initialValues: Record<string, string> = {};
      data.forEach((entry) => {
        initialValues[entry.key] = entry.value;
      });
      setEditValues(initialValues);
    } catch {
      setConfig([]);
    }
  };

  const saveConfig = async (key: string) => {
    const value = editValues[key];
    await fetch(`${API_BASE}/config/${encodeURIComponent(key)}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ value }),
    });
    setRefreshMsg(`Saved ${key} = ${value}`);
    await loadConfig();
  };

  const triggerRefresh = async (serviceName: string) => {
    setRefreshMsg(`Refreshing ${serviceName}...`);
    try {
      const res = await fetch(`${API_BASE}/refresh/${serviceName}`, {
        method: "POST",
      });
      const data = await res.json();
      setRefreshMsg(`Refreshed ${serviceName}: ${JSON.stringify(data)}`);
    } catch (err) {
      setRefreshMsg(`Error refreshing ${serviceName}: ${String(err)}`);
    }
  };

  useEffect(() => {
    if (tab === "health") loadHealth();
    if (tab === "config") loadConfig();
  }, [tab]);

  const tabStyle = (active: boolean): React.CSSProperties => ({
    padding: "8px 20px",
    cursor: "pointer",
    fontWeight: active ? "bold" : "normal",
    borderBottom: active ? "2px solid #4945ff" : "2px solid transparent",
    background: "none",
    border: "none",
    fontSize: "14px",
  });

  const cardStyle: React.CSSProperties = {
    display: "inline-block",
    padding: "16px 24px",
    margin: "8px",
    borderRadius: "8px",
    border: "1px solid #e0e0e0",
    minWidth: "160px",
    textAlign: "center",
  };

  return (
    <div style={{ padding: "24px", fontFamily: "sans-serif" }}>
      <h1 style={{ marginBottom: "16px" }}>Service Monitor</h1>

      {/* Tab bar */}
      <div style={{ borderBottom: "1px solid #e0e0e0", marginBottom: "24px" }}>
        <button
          style={tabStyle(tab === "health")}
          onClick={() => setTab("health")}
        >
          Health
        </button>
        <button
          style={tabStyle(tab === "config")}
          onClick={() => setTab("config")}
        >
          Config
        </button>
        <button
          style={tabStyle(tab === "refresh")}
          onClick={() => setTab("refresh")}
        >
          Refresh
        </button>
      </div>

      {/* Health Tab */}
      {tab === "health" && (
        <div>
          <h2>Service Health</h2>
          <button
            onClick={loadHealth}
            style={{
              marginBottom: "16px",
              padding: "6px 16px",
              cursor: "pointer",
            }}
          >
            Refresh
          </button>
          <div>
            {/*{Object.entries(health).map(([name, info]) => (
              <div
                key={name}
                style={{
                  ...cardStyle,
                  background: info.status === "UP" ? "#e6f9f0" : "#ffe0e0",
                }}
              >
                <div style={{ fontWeight: "bold", marginBottom: "8px" }}>
                  {name}
                </div>
                <div
                  style={{
                    color: info.status === "UP" ? "#0a7a47" : "#c0392b",
                    fontSize: "20px",
                    fontWeight: "bold",
                  }}
                >
                  {info.status}
                </div>
                {info.error && (
                  <div
                    style={{
                      color: "#888",
                      fontSize: "12px",
                      marginTop: "4px",
                    }}
                  >
                    {info.error}
                  </div>
                )}
              </div>
            ))}*/}
          </div>
        </div>
      )}

      {/* Config Tab */}
      {tab === "config" && (
        <div>
          <h2>Consul KV Configuration</h2>
          <button
            onClick={loadConfig}
            style={{
              marginBottom: "16px",
              padding: "6px 16px",
              cursor: "pointer",
            }}
          >
            Reload
          </button>
          {refreshMsg && (
            <div
              style={{
                color: "#0a7a47",
                marginBottom: "12px",
                fontStyle: "italic",
              }}
            >
              {refreshMsg}
            </div>
          )}
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#f5f5f5" }}>
                <th
                  style={{
                    textAlign: "left",
                    padding: "8px 12px",
                    border: "1px solid #e0e0e0",
                  }}
                >
                  Key
                </th>
                <th
                  style={{
                    textAlign: "left",
                    padding: "8px 12px",
                    border: "1px solid #e0e0e0",
                  }}
                >
                  Value
                </th>
                <th
                  style={{ padding: "8px 12px", border: "1px solid #e0e0e0" }}
                >
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {config.map((entry) => (
                <tr key={entry.key}>
                  <td
                    style={{
                      padding: "8px 12px",
                      border: "1px solid #e0e0e0",
                      fontFamily: "monospace",
                      fontSize: "13px",
                    }}
                  >
                    {entry.key}
                  </td>
                  <td
                    style={{
                      padding: "4px 12px",
                      border: "1px solid #e0e0e0",
                    }}
                  >
                    <input
                      value={editValues[entry.key] ?? entry.value}
                      onChange={(e) =>
                        setEditValues((prev) => ({
                          ...prev,
                          [entry.key]: e.target.value,
                        }))
                      }
                      style={{
                        padding: "4px 8px",
                        width: "200px",
                        border: "1px solid #ccc",
                        borderRadius: "4px",
                      }}
                    />
                  </td>
                  <td
                    style={{
                      padding: "4px 12px",
                      border: "1px solid #e0e0e0",
                      textAlign: "center",
                    }}
                  >
                    <button
                      onClick={() => saveConfig(entry.key)}
                      style={{
                        padding: "4px 12px",
                        background: "#4945ff",
                        color: "white",
                        border: "none",
                        borderRadius: "4px",
                        cursor: "pointer",
                      }}
                    >
                      Save
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Refresh Tab */}
      {tab === "refresh" && (
        <div>
          <h2>Manual Refresh Trigger</h2>
          <p style={{ color: "#666", marginBottom: "16px" }}>
            Triggers <code>POST /actuator/refresh</code> on the selected
            service. Use this if the automatic Consul Watch did not fire.
          </p>
          {refreshMsg && (
            <div
              style={{
                color: "#0a7a47",
                marginBottom: "12px",
                fontStyle: "italic",
              }}
            >
              {refreshMsg}
            </div>
          )}
          {["data-service", "order-service"].map((name) => (
            <div
              key={name}
              style={{
                ...cardStyle,
                display: "block",
                marginBottom: "12px",
                maxWidth: "320px",
              }}
            >
              <div style={{ fontWeight: "bold", marginBottom: "12px" }}>
                {name}
              </div>
              <button
                onClick={() => triggerRefresh(name)}
                style={{
                  padding: "8px 20px",
                  background: "#4945ff",
                  color: "white",
                  border: "none",
                  borderRadius: "6px",
                  cursor: "pointer",
                  fontSize: "14px",
                }}
              >
                Trigger Refresh
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default App;
