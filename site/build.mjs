// Only pinned public inputs are used. Set OLO_PUBLIC_INPUT for an offline copy.
import "./guide.mjs";
import "./tour-page.mjs";
import { prepare } from "./edition/prepare.mjs";

await prepare(process.env.OLO_PUBLIC_INPUT || null);
