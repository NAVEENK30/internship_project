import { useEffect, useState } from "react";
import axios from "axios";
import { ShieldCheck, Server, Activity, AlertTriangle, RefreshCw } from "lucide-react";
import "./App.css";

const API = "http://127.0.0.1:5000/api/applications";

function App() {
    const [apps, setApps] = useState([]);
    const [connected, setConnected] = useState(false);
    const [message, setMessage] = useState("");
    const [name, setName] = useState("Campus Portal");

    async function loadApps() {
        try {
            const res = await axios.get(API);
            const records = Array.isArray(res.data)
                ? res.data
                : res.data.value || [];

            setApps(records);
            setConnected(true);
        } catch {
            setConnected(false);
        }
    }

    useEffect(() => {
        loadApps();
        const timer = setInterval(loadApps, 5000);
        return () => clearInterval(timer);
    }, []);

    async function register(e) {
        e.preventDefault();

        try {
            await axios.post(API, {
                name,
                url: "http://localhost:4000/health",
                containerName: "autoheal-sample"
            });

            setMessage("Application registered successfully.");
            loadApps();
        } catch (err) {
            setMessage(
                err.response?.status === 409
                    ? "Application already registered."
                    : "Registration failed."
            );
        }
    }

    const stats = [
        { label: "Total Applications", value: apps.length, Icon: Server },
        { label: "Healthy", value: apps.filter(a => a.status === "healthy").length, Icon: Activity },
        { label: "Unhealthy", value: apps.filter(a => a.status === "unhealthy").length, Icon: AlertTriangle },
        { label: "Recovering", value: apps.filter(a => a.status === "recovering").length, Icon: RefreshCw }
    ];

    return (
        <main>
            <header>
                <div>
                    <h1><ShieldCheck size={38}/> AutoHeal</h1>
                    <p>Automated Application Monitoring and Recovery</p>
                </div>
                <span className={connected ? "online" : "offline"}>
                    {connected ? "Backend Connected" : "Backend Disconnected"}
                </span>
            </header>

            <div className="stats">
                {stats.map(({label, value, Icon}) => (
                    <div className="card" key={label}>
                        <Icon color="#38bdf8"/>
                        <h2>{value}</h2>
                        <p>{label}</p>
                    </div>
                ))}
            </div>

            <section>
                <h2>Register Application</h2>
                <form onSubmit={register}>
                    <label>Application Name</label>
                    <input value={name}
                        onChange={e => setName(e.target.value)}
                        required />

                    <label>Health Check URL</label>
                    <input value="http://localhost:4000/health" readOnly />

                    <label>Container Name</label>
                    <input value="autoheal-sample" readOnly />

                    <button type="submit">Register Application</button>
                </form>
                <p className="message">{message}</p>
            </section>

            <section>
                <h2>Registered Applications</h2>

                {apps.length === 0 && <p>No applications registered.</p>}

                {apps.map(a => (
                    <article key={a._id}>
                        <div className="app-header">
                            <h3>{a.name || a.containerName}</h3>
                            <span className={"status " + a.status}>
                                {a.status.toUpperCase()}
                            </span>
                        </div>

                        <p>Endpoint: {a.url}</p>
                        <p>Container: {a.containerName}</p>
                        <p>Failed Checks: {a.failureCount}</p>
                        <p>Last Checked: {
                            a.lastChecked
                            ? new Date(a.lastChecked).toLocaleString()
                            : "Not monitored yet"
                        }</p>
                    </article>
                ))}
            </section>

            <footer>AutoHeal | DevOps Internship Project</footer>
        </main>
    );
}

export default App;
