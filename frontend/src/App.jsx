import { useEffect, useState } from "react";
import axios from "axios";

import {
    ShieldCheck,
    Activity,
    Server,
    AlertTriangle,
    RefreshCw,
    Bell,
    Clock,
    CheckCircle,
    TrendingUp,
    History,
    LayoutDashboard,
    Terminal
} from "lucide-react";

import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer
} from "recharts";

import "./App.css";

const API = "/api";

function asArray(data) {
    return Array.isArray(data) ? data : data?.value || [];
}

function seconds(value) {
    return typeof value === "number"
        ? (value / 1000).toFixed(2) + " s"
        : "N/A";
}

function date(value) {
    return value
        ? new Date(value).toLocaleString()
        : "N/A";
}

function App() {

    const [apps, setApps] = useState([]);
    const [incidents, setIncidents] = useState([]);
    const [alerts, setAlerts] = useState([]);
    const [stats, setStats] = useState({});
    const [online, setOnline] = useState(false);
    const [updated, setUpdated] = useState(null);
    const [message, setMessage] = useState("");
    const [filter, setFilter] = useState("all");
    const [name, setName] = useState("Campus Portal");

    async function loadData(signal) {

        try {

            const config = {
                timeout: 4500,
                signal
            };

            const [a, i, s, al] = await Promise.all([
                axios.get(API + "/applications", config),
                axios.get(API + "/incidents", config),
                axios.get(API + "/incidents/stats", config),
                axios.get(API + "/incidents/alerts", config)
            ]);

            setApps(asArray(a.data));
            setIncidents(asArray(i.data));
            setStats(s.data);
            setAlerts(asArray(al.data));

            setOnline(true);
            setUpdated(new Date());

        } catch (error) {

            if (!axios.isCancel(error)) {
                setOnline(false);
            }
        }
    }

    useEffect(() => {

        const controller = new AbortController();

        async function refresh() {
            await loadData(controller.signal);
        }

        refresh();

        const timer = setInterval(refresh, 5000);

        return () => {
            clearInterval(timer);
            controller.abort();
        };

    }, []);

    async function register(event) {

        event.preventDefault();

        try {

            await axios.post(API + "/applications", {
                name,
                url: "http://sample-application:4000/health",
                containerName: "autoheal-sample"
            });

            setMessage("Application registered successfully.");
            loadData();

        } catch (error) {

            setMessage(
                error.response?.status === 409
                    ? "Application already registered."
                    : "Registration failed."
            );
        }
    }

    const healthy = apps.filter(
        a => a.status === "healthy"
    ).length;

    const unhealthy = apps.filter(
        a => a.status === "unhealthy"
    ).length;

    const recovering = apps.filter(
        a => a.status === "recovering"
    ).length;

    const resolved = incidents.filter(
        i => i.status === "resolved"
    );

    function average(field) {

        const values = resolved
            .map(i => i[field])
            .filter(v => typeof v === "number");

        return values.length
            ? seconds(
                values.reduce((a, b) => a + b, 0)
                / values.length
            )
            : "N/A";
    }

    const chartData = resolved.slice(0, 10)
        .reverse()
        .map((i, index) => ({
            name: `Incident ${index + 1}`,
            Detection: typeof i.detectionTimeMs === "number"
                ? i.detectionTimeMs / 1000 : null,
            Recovery: typeof i.recoveryTimeMs === "number"
                ? i.recoveryTimeMs / 1000 : null,
            Downtime: typeof i.downtimeMs === "number"
                ? i.downtimeMs / 1000 : null
        }));

    const visibleIncidents = incidents.filter(
        i => filter === "all" || i.status === filter
    );

    const cards = [
        {
            label: "Applications",
            value: apps.length,
            icon: Server,
            color: "blue"
        },
        {
            label: "Healthy",
            value: healthy,
            icon: Activity,
            color: "green"
        },
        {
            label: "Unhealthy",
            value: unhealthy,
            icon: AlertTriangle,
            color: "red"
        },
        {
            label: "Recovering",
            value: recovering,
            icon: RefreshCw,
            color: "yellow"
        },
        {
            label: "Resolved Incidents",
            value: stats.resolved ?? 0,
            icon: CheckCircle,
            color: "green"
        },
        {
            label: "Resolution Rate",
            value: stats.total
                ? stats.resolutionRate + "%"
                : "N/A",
            icon: TrendingUp,
            color: "purple"
        }
    ];

    return (

        <div className="layout">

            <aside className="sidebar">

                <div className="brand">
                    <ShieldCheck size={34}/>
                    <div>
                        <strong>AutoHeal</strong>
                        <small>DevOps Platform</small>
                    </div>
                </div>

                <nav>
                    <a href="#overview">
                        <LayoutDashboard size={18}/> Overview
                    </a>

                    <a href="#applications">
                        <Server size={18}/> Applications
                    </a>

                    <a href="#analytics">
                        <TrendingUp size={18}/> Analytics
                    </a>

                    <a href="#incidents">
                        <History size={18}/> Incidents
                    </a>

                    <a href="#alerts">
                        <Bell size={18}/> Alerts
                    </a>

                    <a href="#register">
                        <Terminal size={18}/> Registry
                    </a>
                </nav>

                <div className="sidebar-footer">
                    <span className={
                        online ? "green" : "red"
                    }>
                        {online ? "System Online" : "Disconnected"}
                    </span>
                    <small>AutoHeal v1.0</small>
                </div>

            </aside>

            <main>

                <header id="overview">

                    <div>
                        <small>MONITORING / OVERVIEW</small>
                        <h1>Operations Dashboard</h1>
                        <p>
                            Automated application monitoring
                            and recovery
                        </p>
                    </div>

                    <div className="header-actions">
                        <span className={
                            "status " + (online
                                ? "healthy" : "unhealthy")
                        }>
                            {online ? "LIVE" : "OFFLINE"}
                        </span>

                        <button onClick={() => loadData()}>
                            <RefreshCw size={16}/> Refresh
                        </button>
                    </div>

                </header>

                <p className="updated">
                    Last updated: {date(updated)}
                    {" | "} Auto-refresh: 5 seconds
                </p>

                {!online && (
                    <div className="warning">
                        Connection unavailable.
                        Displayed records may be stale.
                    </div>
                )}

                <div className="stats-grid">

                    {cards.map(
                        ({ label, value, icon: Icon, color }) => (
                            <div className="stat" key={label}>
                                <Icon className={color}/>
                                <h2 className={color}>{value}</h2>
                                <p>{label}</p>
                            </div>
                        )
                    )}

                </div>

                <section id="applications">

                    <h2>
                        <Server size={20}/>
                        Application Monitoring
                    </h2>

                    {apps.length === 0 && (
                        <p>No applications registered.</p>
                    )}

                    {apps.map(a => (

                        <div className="application" key={a._id}>

                            <div className="application-title">

                                <div>
                                    <h3>
                                        {a.name || a.containerName}
                                    </h3>

                                    <p>{a.containerName}</p>
                                </div>

                                <span className={"status " + a.status}>
                                    {a.status.toUpperCase()}
                                </span>

                            </div>

                            <div className="details">

                                <div>
                                    <small>HEALTH ENDPOINT</small>
                                    <p>{a.url}</p>
                                </div>

                                <div>
                                    <small>FAILED CHECKS</small>
                                    <p>{a.failureCount}</p>
                                </div>

                                <div>
                                    <small>LAST CHECKED</small>
                                    <p>{date(a.lastChecked)}</p>
                                </div>

                            </div>

                        </div>

                    ))}

                </section>

                <section id="analytics">

                    <h2>
                        <TrendingUp size={20}/>
                        Recovery Analytics
                    </h2>

                    <p className="muted">
                        Estimated timings from observed health checks.
                        Averages use the returned incident history.
                    </p>

                    <div className="metrics">

                        <div>
                            <Clock size={18}/>
                            <h3>{average("detectionTimeMs")}</h3>
                            <small>Average Detection Time</small>
                        </div>

                        <div>
                            <RefreshCw size={18}/>
                            <h3>{average("recoveryTimeMs")}</h3>
                            <small>Average Recovery Time</small>
                        </div>

                        <div>
                            <Activity size={18}/>
                            <h3>{average("downtimeMs")}</h3>
                            <small>Average Observed Downtime</small>
                        </div>

                    </div>

                    <p>
                        Automatic recoveries:
                        {" "}{stats.automatic ?? 0}
                    </p>

                    {chartData.length > 0 ? (

                        <div className="chart">

                            <ResponsiveContainer
                                width="100%"
                                height={300}
                            >

                                <BarChart data={chartData}>

                                    <CartesianGrid
                                        stroke="#25334a"
                                        strokeDasharray="3 3"
                                    />

                                    <XAxis
                                        dataKey="name"
                                        stroke="#94a3b8"
                                    />

                                    <YAxis
                                        stroke="#94a3b8"
                                        unit="s"
                                    />

                                    <Tooltip
                                        contentStyle={{
                                            background: "#172338",
                                            border: "1px solid #334155",
                                            color: "#f8fafc"
                                        }}
                                        formatter={value =>
                                            Number(value).toFixed(2) + " s"
                                        }
                                    />

                                    <Legend/>

                                    <Bar
                                        dataKey="Detection"
                                        fill="#38bdf8"
                                        radius={[5,5,0,0]}
                                    />

                                    <Bar
                                        dataKey="Recovery"
                                        fill="#4ade80"
                                        radius={[5,5,0,0]}
                                    />

                                    <Bar
                                        dataKey="Downtime"
                                        fill="#a78bfa"
                                        radius={[5,5,0,0]}
                                    />

                                </BarChart>

                            </ResponsiveContainer>

                        </div>

                    ) : (
                        <p>No resolved incident metrics available.</p>
                    )}

                </section>

                <section id="incidents">

                    <div className="section-heading">

                        <h2>
                            <History size={20}/> Incident History
                        </h2>

                        <select
                            value={filter}
                            onChange={e => setFilter(e.target.value)}
                        >
                            <option value="all">All incidents</option>
                            <option value="resolved">Resolved</option>
                            <option value="open">Open</option>
                            <option value="recovering">Recovering</option>
                            <option value="escalated">Escalated</option>
                        </select>

                    </div>

                    <div className="table-wrapper">

                        <table>

                            <thead>
                                <tr>
                                    <th>Incident</th>
                                    <th>Detected</th>
                                    <th>Status</th>
                                    <th>Attempts</th>
                                    <th>Detection</th>
                                    <th>Recovery</th>
                                    <th>Downtime</th>
                                </tr>
                            </thead>

                            <tbody>

                                {visibleIncidents.map(i => (

                                    <tr key={i._id}>

                                        <td>
                                            <strong>
                                                {i.applicationName}
                                            </strong>

                                            <small>
                                                #{i._id.slice(-8)}
                                            </small>
                                            <small>{i.reason}</small>
                                        </td>

                                        <td>{date(i.detectedAt)}</td>

                                        <td>
                                            <span className={
                                                "status " + i.status
                                            }>
                                                {i.status}
                                            </span>
                                            <small>{i.resolution}</small>
                                        </td>

                                        <td>{i.recoveryAttempts}</td>
                                        <td>{seconds(i.detectionTimeMs)}</td>
                                        <td>{seconds(i.recoveryTimeMs)}</td>
                                        <td>{seconds(i.downtimeMs)}</td>

                                    </tr>

                                ))}

                                {visibleIncidents.length === 0 && (
                                    <tr>
                                        <td colSpan="7">
                                            No matching incidents.
                                        </td>
                                    </tr>
                                )}

                            </tbody>

                        </table>

                    </div>

                </section>

                <section id="alerts">

                    <h2>
                        <Bell size={20}/>
                        Administrator Alerts ({alerts.length})
                    </h2>

                    {alerts.length === 0 ? (

                        <div className={
                            online ? "success-box" : "warning"
                        }>
                            <CheckCircle size={20}/>
                            {online
                                ? "No active escalated incidents."
                                : "Alert status unavailable."}
                        </div>

                    ) : alerts.map(a => (

                        <div className="alert-box" key={a._id}>

                            <h3>
                                <AlertTriangle size={18}/>
                                Manual intervention required
                            </h3>

                            <p>{a.applicationName}</p>
                            <p>{a.lastError || a.reason}</p>
                            <p>Attempts: {a.recoveryAttempts}</p>
                            <p>{date(a.escalatedAt)}</p>

                        </div>

                    ))}

                </section>

                <section id="register">

                    <h2>
                        <Server size={20}/> Application Registry
                    </h2>

                    <form onSubmit={register}>

                        <label>Application Name</label>

                        <input
                            required
                            value={name}
                            onChange={e => setName(e.target.value)}
                        />

                        <label>Authorized Health Endpoint</label>

                        <input
                            readOnly
                            value="http://sample-application:4000/health"
                        />

                        <label>Authorized Container</label>

                        <input
                            readOnly
                            value="autoheal-sample"
                        />

                        <button type="submit">
                            Register Application
                        </button>

                    </form>

                    <p>{message}</p>

                </section>

                <footer>
                    AutoHeal | Automated Application Monitoring
                    and Recovery | DevOps Internship Project
                </footer>

            </main>

        </div>
    );
}

export default App;