<!-- pages/admin/labels.vue -->
<template>
  <div>
    <ClientOnly>
      <!-- Login Form -->
      <AdminLogin
        v-if="!isAuthenticated"
        :is-logging-in="isLoggingIn"
        :login-error="loginError"
        @login="handleLogin"
      />

      <!-- Admin Dashboard -->
      <div v-else>
        <div class="flex justify-between items-center mb-6">
          <h1 class="text-3xl font-serif font-bold">Label Verificatie</h1>
          <div class="flex space-x-4">
            <NuxtLink to="/admin/publish" class="btn btn-secondary">
              Naar Publicatiestatus
            </NuxtLink>
            <button class="btn btn-secondary" @click="logout">Uitloggen</button>
          </div>
        </div>

        <!-- Pagination Controls (Top) -->
        <div class="flex justify-between items-center mb-4">
          <div>
            <label for="pageSize" class="mr-2">Items per pagina:</label>
            <select
              id="pageSize"
              v-model="pageSize"
              class="border rounded px-2 py-1"
              @change="updatePageSize"
            >
              <option value="10">10</option>
              <option value="20">20</option>
              <option value="30">30</option>
              <option value="50">50</option>
            </select>
          </div>
          <div class="flex items-center">
            <button class="btn btn-secondary mr-2" :disabled="currentPage === 1" @click="prevPage">
              Vorige
            </button>
            <span>Pagina {{ currentPage }} van {{ totalPages }}</span>
            <button
              class="btn btn-secondary ml-2"
              :disabled="currentPage === totalPages"
              @click="nextPage"
            >
              Volgende
            </button>
          </div>
        </div>

        <!-- Label Verification Tab -->
        <AdminLabelVerification
          :paintings="paginatedPaintings"
          :is-loading="isLoading"
          @refresh="fetchPaintings"
        />

        <!-- Pagination Controls (Bottom) -->
        <div class="flex justify-center mt-4">
          <button class="btn btn-secondary mr-2" :disabled="currentPage === 1" @click="prevPage">
            Vorige
          </button>
          <span>Pagina {{ currentPage }} van {{ totalPages }}</span>
          <button
            class="btn btn-secondary ml-2"
            :disabled="currentPage === totalPages"
            @click="nextPage"
          >
            Volgende
          </button>
        </div>
      </div>

      <template #fallback>
        <div class="py-12 text-center">
          <LoadingSpinner show-message message="Admin dashboard laden..." />
        </div>
      </template>
    </ClientOnly>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';

const { isAuthenticated, loginError, isLoggingIn, checkSession, login, logout } = useAdmin();

// Painting data and loading states
const { clearCache } = useImageService();
const { showSuccess, showError } = useToast();
const paintings = ref([]);
const isLoading = ref(true);

// Pagination
const currentPage = ref(1);
const pageSize = ref(20); // Adjust as needed
const totalPaintings = ref(0);
const totalPages = ref(1);
const paginatedPaintings = ref([]);

async function handleLogin(password) {
  if (await login(password)) fetchPaintings();
}

// Data fetching
async function fetchPaintings() {
  isLoading.value = true;

  try {
    // All paintings, also the ones that are not published
    const paintingsData = await $fetch('/api/admin/paintings');
    // The gallery itself must not show what the administrator changes from an old list
    clearCache();

    // Validate paintingsData
    if (!paintingsData) {
      console.error('getAllPaintings returned null');
      showError('Geen schilderijen kunnen ophalen. Er is een technisch probleem.', 'Ophaalfout');
      paintings.value = [];
      return;
    }

    // Ensure paintingsData is an array
    const paintingsArray = Array.isArray(paintingsData) ? paintingsData : [];

    // Enhance painting data with label information
    paintings.value = paintingsArray.map((painting) => {
      return {
        ...painting,
        currentLabel: painting.labelNumber || '',
        correctedLabel: painting.labelNumber || '',
        labelStatus: determineLabelStatus(painting),
        published: painting.published !== undefined ? painting.published : true, // Default to published if not specified
      };
    });

    totalPaintings.value = paintings.value.length;
    totalPages.value = Math.ceil(totalPaintings.value / pageSize.value);
    updatePaginatedPaintings();

    showSuccess('Schilderijen succesvol geladen.', 'Data geladen');

    // Debug information
    console.log('Labels page - Loaded paintings:', paintings.value.length);
    if (paintings.value.length > 0) {
      console.log('Labels page - Sample painting:', JSON.stringify(paintings.value[0], null, 2));
    }
  } catch (error) {
    console.error('Error fetching paintings:', error);
    showError('Kon de schilderijen niet laden. Probeer het later nog eens.', 'Laad fout');
    paintings.value = [];
  } finally {
    isLoading.value = false;
  }
}

function updatePaginatedPaintings() {
  const start = (currentPage.value - 1) * pageSize.value;
  const end = start + pageSize.value;
  paginatedPaintings.value = paintings.value.slice(start, end);
}

function nextPage() {
  if (currentPage.value < totalPages.value) {
    currentPage.value++;
    updatePaginatedPaintings();
  }
}

function prevPage() {
  if (currentPage.value > 1) {
    currentPage.value--;
    updatePaginatedPaintings();
  }
}

function updatePageSize() {
  currentPage.value = 1; // Reset to the first page when page size changes
  totalPages.value = Math.ceil(totalPaintings.value / pageSize.value);
  updatePaginatedPaintings();
}

// Determine label status
function determineLabelStatus(painting) {
  if (!painting.labelNumber) {
    return 'missing';
  }

  // In a real implementation, this would come from server-side verification
  // Here we default to 'needs_review' for any label
  return painting.verified ? 'verified' : 'needs_review';
}

onMounted(async () => {
  if (await checkSession()) fetchPaintings();
});

// SEO meta tags
useHead({
  title: 'Label Verificatie | Admin Dashboard | Tom van As Kunstgalerij',
});
</script>
