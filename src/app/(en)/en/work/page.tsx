import { pageMetadata } from "@/app/shell";
import { Catalogue } from "@/components/pages/work";
import { catalogue as words } from "@/content/work";

export const metadata = pageMetadata("en", "work", words.tab, words.lead);
export default Catalogue;
