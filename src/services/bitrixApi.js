import axios from 'axios';

export async function fetchCompanies(webhookBaseUrl, limit = 10000, pageSize = 50) {
  if (!webhookBaseUrl.endsWith('/')) {
    webhookBaseUrl = webhookBaseUrl + '/';
  }

  const methodUrl = `${webhookBaseUrl}crm.company.list.json`;
  let allCompanies = [];
  let start = 0;
  let hasMore = true;

  while (hasMore && allCompanies.length < limit) {
    const params = {
      start,
      order: { ID: 'ASC' },
    };

    const response = await axios.post(methodUrl, params);

    if (response.data.error) {
      throw new Error(
        `Bitrix24 error: ${response.data.error} - ${response.data.error_description || ''}`
      );
    }

    const items = response.data.result || [];

    allCompanies = allCompanies.concat(items);

    if (typeof response.data.next === 'number') {
      start = response.data.next;
      hasMore = true;
    } else {
      hasMore = false;
    }

    if (items.length === 0) {
      hasMore = false;
    }
  }

  return allCompanies.slice(0, limit);
}

