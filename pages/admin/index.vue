<!-- pages/admin/index.vue (updated to redirect) -->
<template>
  <div>
    <ClientOnly>
      <!-- Login Form -->
      <AdminLogin
        v-if="!isAuthenticated"
        :is-logging-in="isLoggingIn"
        :login-error="loginError"
        @login="login"
      />

      <!-- Admin Dashboard -->
      <div v-else class="py-12 text-center">
        <h1 class="text-3xl font-serif font-bold mb-8">Admin Dashboard</h1>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-3xl mx-auto">
          <div class="bg-white rounded-lg shadow-md p-8 hover:shadow-lg transition-shadow">
            <h2 class="text-2xl font-serif font-semibold mb-4">Label Verificatie</h2>
            <p class="text-gray-600 mb-6">
              Controleer en verifieer de labels van schilderijen in de collectie.
            </p>
            <NuxtLink to="/admin/labels" class="btn btn-primary w-full">
              Ga naar Label Verificatie
            </NuxtLink>
          </div>

          <div class="bg-white rounded-lg shadow-md p-8 hover:shadow-lg transition-shadow">
            <h2 class="text-2xl font-serif font-semibold mb-4">Publicatiestatus</h2>
            <p class="text-gray-600 mb-6">
              Beheer welke schilderijen zichtbaar zijn op de website.
            </p>
            <NuxtLink to="/admin/publish" class="btn btn-primary w-full">
              Ga naar Publicatiestatus
            </NuxtLink>
          </div>
        </div>

        <div class="mt-8">
          <button class="btn btn-secondary" @click="logout">Uitloggen</button>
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
import { onMounted } from 'vue';

const { isAuthenticated, loginError, isLoggingIn, checkSession, login, logout } = useAdmin();

onMounted(checkSession);

// SEO meta tags
useHead({
  title: 'Admin Dashboard | Tom van As Kunstgalerij',
});
</script>
