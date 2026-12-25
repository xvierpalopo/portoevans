import { results } from "@/content/esports";
import { Tally } from "./tally";
import "./results.css";

/** Every result on the site, newest first. */
export const Results = () => <Tally rows={results} />;
