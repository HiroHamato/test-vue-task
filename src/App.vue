<script setup>
import { ref } from 'vue';
import { fetchCompanies } from './services/bitrixApi';

const webhookBaseUrl = ref('');
const limit = ref(10000);

const companies = ref([]);
const loading = ref(false);
const error = ref(null);
const selectedCompany = ref(null);

async function loadCompanies() {
  error.value = null;
  companies.value = [];
  selectedCompany.value = null;
  loading.value = true;

  try {
    if (!webhookBaseUrl.value) {
      throw new Error('Укажите базовый URL вебхука Битрикс24.');
    }

    const data = await fetchCompanies(webhookBaseUrl.value, Number(limit.value) || 10000);
    companies.value = data;
  } catch (e) {
    error.value = e.message || String(e);
  } finally {
    loading.value = false;
  }
}

function selectCompany(company) {
  selectedCompany.value = company;
}

function closeDetails() {
  selectedCompany.value = null;
}
</script>

<template>
  <div class="app">
    <div class="header">
      <h1>Список компаний из Битрикс24</h1>
    </div>

    <div class="controls">
      <div class="field">
        <div class="field-label">Базовый URL вебхука</div>
        <input
          v-model="webhookBaseUrl"
          type="text"
          placeholder="https://yourportal.bitrix24.ru/rest/USER_ID/WEBHOOK_TOKEN/"
        />
      </div>

      <div class="field">
        <div class="field-label">Количество компаний</div>
        <input v-model.number="limit" type="number" min="1" max="10000" />
      </div>

      <button :disabled="loading" @click="loadCompanies" class="btn-primary">
        {{ loading ? 'Загрузка...' : 'Загрузить компании' }}
      </button>
    </div>

    <div v-if="error" class="error-message">
      <div class="error-icon">⚠️</div>
      <div class="error-text">{{ error }}</div>
    </div>

    <div v-if="!loading && !error && companies.length" class="stats">
      <div class="stats-item">
        <div class="stats-value">{{ companies.length }}</div>
        <div class="stats-label">Загружено компаний</div>
      </div>
    </div>

    <div v-if="companies.length" class="content-layout">
      <div class="companies-wrapper">
        <div class="companies-grid">
          <div 
            v-for="company in companies" 
            :key="company.ID" 
            class="company-card"
            :class="{ 'company-card-selected': selectedCompany && selectedCompany.ID === company.ID }"
            @click="selectCompany(company)"
          >
            <div class="company-header">
              <div class="company-id">#{{ company.ID }}</div>
              <div v-if="company.COMPANY_TYPE" class="company-type">{{ company.COMPANY_TYPE }}</div>
            </div>
            <div class="company-title">{{ company.TITLE || 'Без названия' }}</div>
            <div class="company-details">
              <div v-if="company.PHONE && company.PHONE[0] && company.PHONE[0].VALUE" class="company-detail">
                <div class="detail-icon">📞</div>
                <div class="detail-value">{{ company.PHONE[0].VALUE }}</div>
              </div>
              <div v-if="company.EMAIL && company.EMAIL[0] && company.EMAIL[0].VALUE" class="company-detail">
                <div class="detail-icon">✉️</div>
                <div class="detail-value">{{ company.EMAIL[0].VALUE }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div v-if="selectedCompany" class="details-panel">
        <div class="details-header">
          <h2>Детальная информация</h2>
          <button @click="closeDetails" class="close-btn">×</button>
        </div>
        <div class="details-content">
          <div class="detail-section">
            <div class="detail-section-title">Основная информация</div>
            <div class="detail-row">
              <div class="detail-label">ID</div>
              <div class="detail-value-full">{{ selectedCompany.ID }}</div>
            </div>
            <div class="detail-row" v-if="selectedCompany.TITLE">
              <div class="detail-label">Название</div>
              <div class="detail-value-full">{{ selectedCompany.TITLE }}</div>
            </div>
            <div class="detail-row" v-if="selectedCompany.COMPANY_TYPE">
              <div class="detail-label">Тип</div>
              <div class="detail-value-full">{{ selectedCompany.COMPANY_TYPE }}</div>
            </div>
            <div class="detail-row" v-if="selectedCompany.INDUSTRY">
              <div class="detail-label">Отрасль</div>
              <div class="detail-value-full">{{ selectedCompany.INDUSTRY }}</div>
            </div>
            <div class="detail-row" v-if="selectedCompany.EMPLOYEES">
              <div class="detail-label">Количество сотрудников</div>
              <div class="detail-value-full">{{ selectedCompany.EMPLOYEES }}</div>
            </div>
            <div class="detail-row" v-if="selectedCompany.REVENUE">
              <div class="detail-label">Выручка</div>
              <div class="detail-value-full">{{ selectedCompany.REVENUE }}</div>
            </div>
            <div class="detail-row" v-if="selectedCompany.CURRENCY_ID">
              <div class="detail-label">Валюта</div>
              <div class="detail-value-full">{{ selectedCompany.CURRENCY_ID }}</div>
            </div>
          </div>

          <div class="detail-section" v-if="selectedCompany.PHONE && selectedCompany.PHONE.length">
            <div class="detail-section-title">Телефоны</div>
            <div v-for="(phone, index) in selectedCompany.PHONE" :key="index" class="detail-row">
              <div class="detail-label">{{ phone.VALUE_TYPE || 'Телефон' }}</div>
              <div class="detail-value-full">{{ phone.VALUE }}</div>
            </div>
          </div>

          <div class="detail-section" v-if="selectedCompany.EMAIL && selectedCompany.EMAIL.length">
            <div class="detail-section-title">Email</div>
            <div v-for="(email, index) in selectedCompany.EMAIL" :key="index" class="detail-row">
              <div class="detail-label">{{ email.VALUE_TYPE || 'Email' }}</div>
              <div class="detail-value-full">{{ email.VALUE }}</div>
            </div>
          </div>

          <div class="detail-section" v-if="selectedCompany.WEB && selectedCompany.WEB.length">
            <div class="detail-section-title">Веб-сайты</div>
            <div v-for="(web, index) in selectedCompany.WEB" :key="index" class="detail-row">
              <div class="detail-label">{{ web.VALUE_TYPE || 'Сайт' }}</div>
              <div class="detail-value-full">
                <a :href="web.VALUE" target="_blank" class="detail-link">{{ web.VALUE }}</a>
              </div>
            </div>
          </div>

          <div class="detail-section" v-if="selectedCompany.ADDRESS">
            <div class="detail-section-title">Адрес</div>
            <div class="detail-row">
              <div class="detail-label">Адрес</div>
              <div class="detail-value-full">{{ selectedCompany.ADDRESS }}</div>
            </div>
            <div class="detail-row" v-if="selectedCompany.ADDRESS_2">
              <div class="detail-label">Адрес 2</div>
              <div class="detail-value-full">{{ selectedCompany.ADDRESS_2 }}</div>
            </div>
            <div class="detail-row" v-if="selectedCompany.ADDRESS_CITY">
              <div class="detail-label">Город</div>
              <div class="detail-value-full">{{ selectedCompany.ADDRESS_CITY }}</div>
            </div>
            <div class="detail-row" v-if="selectedCompany.ADDRESS_POSTAL_CODE">
              <div class="detail-label">Индекс</div>
              <div class="detail-value-full">{{ selectedCompany.ADDRESS_POSTAL_CODE }}</div>
            </div>
            <div class="detail-row" v-if="selectedCompany.ADDRESS_REGION">
              <div class="detail-label">Регион</div>
              <div class="detail-value-full">{{ selectedCompany.ADDRESS_REGION }}</div>
            </div>
            <div class="detail-row" v-if="selectedCompany.ADDRESS_PROVINCE">
              <div class="detail-label">Область</div>
              <div class="detail-value-full">{{ selectedCompany.ADDRESS_PROVINCE }}</div>
            </div>
            <div class="detail-row" v-if="selectedCompany.ADDRESS_COUNTRY">
              <div class="detail-label">Страна</div>
              <div class="detail-value-full">{{ selectedCompany.ADDRESS_COUNTRY }}</div>
            </div>
          </div>

          <div class="detail-section" v-if="selectedCompany.COMMENTS">
            <div class="detail-section-title">Комментарии</div>
            <div class="detail-row">
              <div class="detail-value-full">{{ selectedCompany.COMMENTS }}</div>
            </div>
          </div>

          <div class="detail-section" v-if="selectedCompany.ASSIGNED_BY_ID">
            <div class="detail-section-title">Ответственный</div>
            <div class="detail-row">
              <div class="detail-label">ID ответственного</div>
              <div class="detail-value-full">{{ selectedCompany.ASSIGNED_BY_ID }}</div>
            </div>
          </div>

          <div class="detail-section" v-if="selectedCompany.CREATED_BY_ID">
            <div class="detail-section-title">Создание</div>
            <div class="detail-row" v-if="selectedCompany.DATE_CREATE">
              <div class="detail-label">Дата создания</div>
              <div class="detail-value-full">{{ selectedCompany.DATE_CREATE }}</div>
            </div>
            <div class="detail-row" v-if="selectedCompany.CREATED_BY_ID">
              <div class="detail-label">Создал</div>
              <div class="detail-value-full">{{ selectedCompany.CREATED_BY_ID }}</div>
            </div>
            <div class="detail-row" v-if="selectedCompany.MODIFY_BY_ID">
              <div class="detail-label">Изменил</div>
              <div class="detail-value-full">{{ selectedCompany.MODIFY_BY_ID }}</div>
            </div>
            <div class="detail-row" v-if="selectedCompany.DATE_MODIFY">
              <div class="detail-label">Дата изменения</div>
              <div class="detail-value-full">{{ selectedCompany.DATE_MODIFY }}</div>
            </div>
          </div>

          <div class="detail-section" v-if="selectedCompany.OPENED === 'Y' || selectedCompany.OPENED === 'N'">
            <div class="detail-section-title">Статус</div>
            <div class="detail-row">
              <div class="detail-label">Открыта</div>
              <div class="detail-value-full">{{ selectedCompany.OPENED === 'Y' ? 'Да' : 'Нет' }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-if="!loading && !error && !companies.length" class="empty-state">
      <div class="empty-icon">📋</div>
      <div class="empty-text">Нажмите "Загрузить компании", чтобы получить данные из Битрикс24</div>
    </div>
  </div>
</template>

<style scoped>
.app {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 32px 16px;
  font-family: 'Inter', sans-serif;
}

.header {
  display: flex;
  justify-content: center;
  margin-bottom: 32px;
}

h1 {
  font-size: 32px;
  font-weight: 700;
  color: white;
  margin: 0;
  text-align: center;
}

.controls {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  max-width: 1200px;
  margin: 0 auto 24px;
  background: white;
  padding: 24px;
  border-radius: 12px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.field {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 200px;
}

.field-label {
  font-size: 14px;
  font-weight: 500;
  color: #374151;
  margin-bottom: 8px;
}

input {
  padding: 12px 16px;
  border-radius: 8px;
  border: 2px solid #e5e7eb;
  font-size: 14px;
  transition: all 0.2s;
  font-family: 'Inter', sans-serif;
}

input:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.btn-primary {
  padding: 12px 24px;
  border: none;
  border-radius: 8px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
  align-self: flex-end;
  font-family: 'Inter', sans-serif;
}

.btn-primary:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}

.error-message {
  display: flex;
  align-items: center;
  gap: 12px;
  max-width: 1200px;
  margin: 0 auto 24px;
  background: #fee2e2;
  border: 2px solid #fca5a5;
  border-radius: 8px;
  padding: 16px;
}

.error-icon {
  font-size: 24px;
}

.error-text {
  color: #991b1b;
  font-size: 14px;
  flex: 1;
}

.stats {
  display: flex;
  justify-content: center;
  max-width: 1200px;
  margin: 0 auto 24px;
}

.stats-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  background: white;
  padding: 20px 32px;
  border-radius: 12px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.stats-value {
  font-size: 36px;
  font-weight: 700;
  color: #667eea;
  margin-bottom: 4px;
}

.stats-label {
  font-size: 14px;
  color: #6b7280;
}


.companies-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
}

.content-layout {
  display: flex;
  gap: 24px;
  max-width: 1600px;
  margin: 0 auto;
  align-items: flex-start;
}

.companies-wrapper {
  flex: 1;
  min-width: 0;
}

.company-card {
  display: flex;
  flex-direction: column;
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: transform 0.2s, box-shadow 0.2s, border 0.2s;
  flex: 1 1 calc(33.333% - 14px);
  min-width: 280px;
  cursor: pointer;
  border: 2px solid transparent;
}

.company-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.15);
}

.company-card-selected {
  border-color: #667eea;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
}

.company-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.company-id {
  font-size: 12px;
  font-weight: 600;
  color: #9ca3af;
  background: #f3f4f6;
  padding: 4px 10px;
  border-radius: 6px;
}

.company-type {
  font-size: 12px;
  font-weight: 500;
  color: #667eea;
  background: #eef2ff;
  padding: 4px 10px;
  border-radius: 6px;
}

.company-title {
  font-size: 18px;
  font-weight: 600;
  color: #111827;
  margin-bottom: 16px;
  line-height: 1.4;
}

.company-details {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: auto;
}

.company-detail {
  display: flex;
  align-items: center;
  gap: 10px;
}

.detail-icon {
  font-size: 16px;
}

.detail-value {
  font-size: 14px;
  color: #4b5563;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  max-width: 1200px;
  margin: 60px auto;
  background: white;
  padding: 48px;
  border-radius: 12px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.empty-icon {
  font-size: 64px;
  margin-bottom: 16px;
}

.empty-text {
  font-size: 16px;
  color: #6b7280;
  text-align: center;
}

.details-panel {
  width: 400px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
  max-height: calc(100vh - 200px);
  position: sticky;
  top: 24px;
}

.details-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  border-bottom: 2px solid #f3f4f6;
}

.details-header h2 {
  font-size: 20px;
  font-weight: 600;
  color: #111827;
  margin: 0;
}

.close-btn {
  width: 32px;
  height: 32px;
  border: none;
  background: #f3f4f6;
  border-radius: 8px;
  font-size: 24px;
  line-height: 1;
  cursor: pointer;
  color: #6b7280;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.close-btn:hover {
  background: #e5e7eb;
  color: #111827;
}

.details-content {
  padding: 20px;
  overflow-y: auto;
  flex: 1;
}

.detail-section {
  margin-bottom: 24px;
}

.detail-section:last-child {
  margin-bottom: 0;
}

.detail-section-title {
  font-size: 16px;
  font-weight: 600;
  color: #667eea;
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 2px solid #eef2ff;
}

.detail-row {
    display: flex;
  flex-direction: column;
  margin-bottom: 12px;
  gap: 4px;
}

.detail-row:last-child {
  margin-bottom: 0;
}

.detail-label {
  font-size: 12px;
  font-weight: 500;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.detail-value-full {
  font-size: 14px;
  color: #111827;
  word-break: break-word;
}

.detail-link {
  color: #667eea;
  text-decoration: none;
}

.detail-link:hover {
  text-decoration: underline;
}

@media (max-width: 1024px) {
  .content-layout {
    flex-direction: column;
  }

  .details-panel {
    width: 100%;
    position: relative;
    top: 0;
    max-height: 600px;
  }
}

@media (max-width: 768px) {
  .companies-grid {
    flex-direction: column;
  }

  .company-card {
    flex: 1 1 100%;
    min-width: 100%;
  }

  .controls {
    flex-direction: column;
  }

  .btn-primary {
    align-self: stretch;
  }
}
</style>
