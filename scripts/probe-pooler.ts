import { Client } from "pg";

const REF = "lwdpqngjuwqtpocjufhz";
const PASSWORD = process.env.PROBE_PASSWORD ?? "";

const regions = [
  "eu-central-1",
  "eu-west-1",
  "eu-west-2",
  "eu-west-3",
  "eu-central-2",
  "eu-north-1",
  "us-east-1",
  "us-east-2",
  "us-west-1",
  "us-west-2",
  "ap-southeast-1",
  "ap-southeast-2",
  "ap-southeast-3",
  "ap-southeast-4",
  "ap-south-1",
  "ap-northeast-1",
  "ap-northeast-2",
  "ap-northeast-3",
  "ca-central-1",
  "sa-east-1",
  "af-south-1",
  "me-central-1",
  "me-south-1",
];

const combos: Array<[number, string]> = [
  [6543, `postgres.${REF}`],
  [5432, `postgres.${REF}`],
  [6543, "postgres"],
  [5432, "postgres"],
];

async function attempt(host: string, port: number, user: string) {
  const client = new Client({
    host,
    port,
    user,
    password: PASSWORD,
    database: "postgres",
    ssl: { rejectUnauthorized: false },
    connectionTimeoutMillis: 7000,
  });
  try {
    await client.connect();
    const res = await client.query(
      "select current_database() as db, current_user as usr"
    );
    await client.end();
    return res.rows[0] as Record<string, string>;
  } catch (error) {
    try {
      await client.end();
    } catch {
      /* ignore */
    }
    throw error;
  }
}

async function main() {
  if (!PASSWORD) {
    console.error("PROBE_PASSWORD is required");
    process.exit(1);
  }

  for (const region of regions) {
    const host = `aws-0-${region}.pooler.supabase.com`;
    for (const [port, user] of combos) {
      try {
        const row = await attempt(host, port, user);
        console.log(
          `SUCCESS host=${host} port=${port} user=${user} db=${row.db} as=${row.usr}`
        );
        process.exit(0);
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        console.log(
          `fail ${host}:${port} user=${user} -> ${message.slice(0, 160)}`
        );
      }
    }
    console.log(`... tried ${region}`);
  }

  console.log("NO MATCH");
  process.exit(2);
}

void main();
