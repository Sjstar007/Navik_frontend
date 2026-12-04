import { createCategoryHubPage } from '@/lib/create-category-page';

export const dynamic = 'force-dynamic';
const { metadata, Page } = createCategoryHubPage('admissions');
export { metadata };
export default Page;
