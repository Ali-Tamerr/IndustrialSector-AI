import { NextResponse } from "next/server";
import { pool, cleanDatabaseUrl } from "@/lib/db";

export const dynamic = 'force-dynamic';

const MOCK_OFFLINE_DATA = {
  machines: [
    {
      id: "MCH-001",
      name: "Rotary Gear Pump A",
      location: "Bay 4 - Chemical Line",
      status: "Operational",
      critical_thresholds: {
        max_temperature: 85.0,
        max_vibration: 4.5,
        min_pressure: 2.0,
        required_part_id: "PART-001"
      }
    },
    {
      id: "MCH-002",
      name: "High-Speed Fan B",
      location: "HVAC Tower 2",
      status: "Degraded",
      critical_thresholds: {
        max_temperature: 90.0,
        max_vibration: 6.0,
        min_pressure: 1.0,
        required_part_id: "PART-004"
      }
    },
    {
      id: "MCH-003",
      name: "Heavy-Duty Compressor C",
      location: "Main Plant Floor",
      status: "Operational",
      critical_thresholds: {
        max_temperature: 95.0,
        max_vibration: 5.0,
        min_pressure: 3.0,
        required_part_id: "PART-002"
      }
    }
  ],
  telemetry: {
    "MCH-001": [
      { timestamp: new Date(Date.now() - 300000).toISOString(), temperature: 55.4, vibration: 1.8, pressure: 5.2, current: 8.2 },
      { timestamp: new Date(Date.now() - 150000).toISOString(), temperature: 56.1, vibration: 1.9, pressure: 5.1, current: 8.3 },
      { timestamp: new Date().toISOString(), temperature: 56.8, vibration: 2.0, pressure: 5.0, current: 8.4 }
    ],
    "MCH-002": [
      { timestamp: new Date(Date.now() - 300000).toISOString(), temperature: 72.0, vibration: 4.8, pressure: 2.0, current: 11.0 },
      { timestamp: new Date(Date.now() - 150000).toISOString(), temperature: 75.5, vibration: 5.4, pressure: 1.8, current: 11.5 },
      { timestamp: new Date().toISOString(), temperature: 78.2, vibration: 5.9, pressure: 1.5, current: 12.1 }
    ],
    "MCH-003": [
      { timestamp: new Date(Date.now() - 300000).toISOString(), temperature: 62.1, vibration: 1.5, pressure: 5.8, current: 7.4 },
      { timestamp: new Date(Date.now() - 150000).toISOString(), temperature: 62.4, vibration: 1.5, pressure: 5.7, current: 7.4 },
      { timestamp: new Date().toISOString(), temperature: 62.8, vibration: 1.6, pressure: 5.7, current: 7.5 }
    ]
  },
  inventory: [
    { part_id: "PART-001", part_name: "Heavy-Duty Bearing Assembly", stock_level: 15, reorder_point: 5, cost: 450.00, location: "Bin A-12" },
    { part_id: "PART-002", part_name: "Impeller Mechanical Seal Kit", stock_level: 8, reorder_point: 3, cost: 320.00, location: "Bin B-04" },
    { part_id: "PART-003", part_name: "Ceramic Pressure Transducer", stock_level: 12, reorder_point: 4, cost: 890.00, location: "Bin C-09" },
    { part_id: "PART-004", part_name: "High-Efficiency Stator Winding", stock_level: 1, reorder_point: 3, cost: 1480.00, location: "Bin D-01" },
    { part_id: "PART-005", part_name: "Coupling Shaft Sleeve", stock_level: 20, reorder_point: 5, cost: 210.00, location: "Bin E-15" }
  ],
  maintenance_orders: [
    {
      id: 101,
      machine_id: "MCH-001",
      priority: "Medium",
      status: "Approved",
      root_cause: "Vibration elevation detected on motor coupling bearings. Pre-approved for routine scheduled replacement.",
      assigned_technician: "Sarah Jenkins",
      diagnosed_component: "Bearing Cage Assembly",
      anomaly_signature: "High rotational harmonic peak (120 Hz)",
      created_at: new Date(Date.now() - 86400000).toISOString(),
      updated_at: new Date(Date.now() - 43200000).toISOString()
    },
    {
      id: 102,
      machine_id: "MCH-002",
      priority: "High",
      status: "Dispatched_Sourcing_Active",
      root_cause: "High vibration & winding temperature spike. Required PART-004 out of stock. Dispatched emergency procurement order to SKF Munich (SUP-001).",
      assigned_technician: "Alex Rivera",
      diagnosed_component: "Stator Winding",
      anomaly_signature: "Thermal ramp slope + 3.2°C/min",
      created_at: new Date(Date.now() - 172800000).toISOString(),
      updated_at: new Date(Date.now() - 86400000).toISOString()
    }
  ],
  graph: {
    nodes: [
      { id: "PART-001", name: "Heavy-Duty Bearing Assembly", type: "Part", risk: "Low", email: "" },
      { id: "PART-004", name: "High-Efficiency Stator Winding", type: "Part", risk: "High", email: "" },
      { id: "SUP-001", name: "SKF Munich", type: "Supplier", risk: "Low", email: "logistics@skf.de" },
      { id: "SUP-003", name: "Siemens Logistics", type: "Supplier", risk: "Low", email: "orders@siemens.com" }
    ],
    links: [
      { id: 1, source: "SUP-001", target: "PART-004", relationship: "Fabricates", transit: 5, price: 1480.00 },
      { id: 2, source: "SUP-003", target: "PART-001", relationship: "Supplies", transit: 3, price: 450.00 }
    ]
  }
};

export async function HEAD(req) {
  const customDbUrl = req.headers.get("x-custom-db-url") || cleanDatabaseUrl;
  if (!customDbUrl) {
    return new Response(null, { status: 500 });
  }
  let client;
  try {
    client = await pool.connect(customDbUrl);
    await client.query("SELECT 1;");
    return new Response(null, { status: 200 });
  } catch (err) {
    console.error("Database connection check failed during HEAD request:", err);
    return new Response(null, { status: 500 });
  } finally {
    if (client) client.release();
  }
}

export async function GET(req) {
  const customDbUrl = req.headers.get("x-custom-db-url") || cleanDatabaseUrl;
  if (!customDbUrl) {
    return NextResponse.json(MOCK_OFFLINE_DATA);
  }

  let client;
  try {
    try {
      client = await pool.connect(customDbUrl);
    } catch (dbConnectErr) {
      console.warn("Database connection failed for GET /api/data, using offline mock data:", dbConnectErr.message);
      return NextResponse.json(MOCK_OFFLINE_DATA);
    }

    const { searchParams } = new URL(req.url);
    let workspaceId = searchParams.get("workspace_id");
    if (!workspaceId) {
      try {
        const workspaceRes = await client.query("SELECT id FROM workspaces LIMIT 1;");
        if (workspaceRes.rows.length > 0) {
          workspaceId = workspaceRes.rows[0].id;
        } else {
          workspaceId = "WS-001";
        }
      } catch (e) {
        workspaceId = "WS-001";
      }
    }

    // A. Fetch Machines
    const machinesRes = await client.query(
      "SELECT id, name, location, status, critical_thresholds FROM machines WHERE workspace_id = $1 ORDER BY id;",
      [workspaceId]
    );
    const machines = machinesRes.rows.map((row) => ({
      id: row.id,
      name: row.name,
      location: row.location,
      status: row.status,
      critical_thresholds: row.critical_thresholds,
    }));

    // B. Fetch Telemetry History (Latest 15 points per machine)
    const telemetryRes = await client.query(
      `SELECT machine_id, timestamp, temperature, vibration, pressure, current, diagnosed_component, anomaly_signature
       FROM (
         SELECT t.*, ROW_NUMBER() OVER (PARTITION BY t.machine_id ORDER BY t.timestamp DESC) AS rn
         FROM sensor_telemetry t
         JOIN machines m ON t.machine_id = m.id
         WHERE m.workspace_id = $1
       ) sub
       WHERE rn <= 15
       ORDER BY machine_id, timestamp ASC;`,
      [workspaceId]
    );

    const telemetry = {};
    for (const row of telemetryRes.rows) {
      if (!telemetry[row.machine_id]) telemetry[row.machine_id] = [];
      telemetry[row.machine_id].push({
        timestamp: row.timestamp.toISOString(),
        temperature: row.temperature,
        vibration: row.vibration,
        pressure: row.pressure,
        current: row.current,
        diagnosed_component: row.diagnosed_component,
        anomaly_signature: row.anomaly_signature,
      });
    }

    // C. Fetch Spare Parts Inventory
    const inventoryRes = await client.query(
      "SELECT part_id, part_name, stock_level, reorder_point, cost, location FROM inventory ORDER BY part_id;"
    );
    const inventory = inventoryRes.rows.map((row) => ({
      part_id: row.part_id,
      part_name: row.part_name,
      stock_level: row.stock_level,
      reorder_point: row.reorder_point,
      cost: parseFloat(row.cost),
      location: row.location,
    }));

    // D. Fetch Maintenance Orders
    const ordersRes = await client.query(
      `SELECT mo.id, mo.machine_id, mo.priority, mo.status, mo.root_cause, mo.assigned_technician, mo.diagnosed_component, mo.anomaly_signature, mo.created_at, mo.updated_at
       FROM maintenance_orders mo
       JOIN machines m ON mo.machine_id = m.id
       WHERE m.workspace_id = $1
       ORDER BY mo.id DESC;`,
      [workspaceId]
    );
    const orders = ordersRes.rows.map((row) => ({
      id: row.id,
      machine_id: row.machine_id,
      priority: row.priority,
      status: row.status,
      root_cause: row.root_cause,
      assigned_technician: row.assigned_technician,
      diagnosed_component: row.diagnosed_component,
      anomaly_signature: row.anomaly_signature,
      created_at: row.created_at.toISOString(),
      updated_at: row.updated_at.toISOString(),
    }));

    // E. Fetch Sourcing Knowledge Graph (Nodes and Edges)
    const graphNodesRes = await client.query(
      "SELECT node_id, node_name, node_type, risk_rating, contact_email FROM supplier_graph;"
    );
    const graphNodes = graphNodesRes.rows.map((row) => ({
      id: row.node_id,
      name: row.node_name,
      type: row.node_type,
      risk: row.risk_rating,
      email: row.contact_email,
    }));

    const graphLinksRes = await client.query(
      "SELECT edge_id, from_node, to_node, relationship, transit_time_days, price FROM supplier_edges;"
    );
    const graphLinks = graphLinksRes.rows.map((row) => ({
      id: row.edge_id,
      source: row.from_node,
      target: row.to_node,
      relationship: row.relationship,
      transit: row.transit_time_days,
      price: parseFloat(row.price),
    }));

    return NextResponse.json({
      machines,
      telemetry,
      inventory,
      maintenance_orders: orders,
      graph: {
        nodes: graphNodes,
        links: graphLinks,
      },
    });
  } catch (err) {
    console.error("Database query execution failed, falling back to offline mock data:", err);
    return NextResponse.json(MOCK_OFFLINE_DATA);
  } finally {
    if (client) client.release();
  }
}
