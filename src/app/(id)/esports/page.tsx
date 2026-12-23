import { pageMetadata } from "@/app/shell";
import { EsportsPage } from "@/components/pages/esports";
import { esports as words } from "@/content/esports";

export const metadata = pageMetadata("id", "esports", words.tab, words.lead);
export default EsportsPage;
