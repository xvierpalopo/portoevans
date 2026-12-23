import { pageMetadata } from "@/app/shell";
import { DegreePage } from "@/components/pages/degree";
import { degree as words } from "@/content/degree";

export const metadata = pageMetadata("id", "degree", words.tab, words.lead);
export default DegreePage;
