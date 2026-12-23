import { pageMetadata } from "@/app/shell";
import { ToolsPage } from "@/components/pages/tools";
import { tools as words } from "@/content/tools";

export const metadata = pageMetadata("id", "tools", words.tab, words.lead);
export default ToolsPage;
