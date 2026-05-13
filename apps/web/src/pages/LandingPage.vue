<script setup lang="ts">
import {
  mdiCalendarClockOutline,
  mdiCheckDecagramOutline,
  mdiHeartOutline,
  mdiLaptop,
  mdiPill,
  mdiShieldCheckOutline,
  mdiStethoscope,
  mdiTabletCellphone,
} from "@mdi/js";
import { AccordionContent, AccordionHeader, AccordionItem, AccordionRoot, AccordionTrigger, Separator } from "reka-ui";
import { UiButton, UiCard } from "@/components/ui";
import AppIcon from "@/components/AppIcon.vue";
import LandingPhoneMockup from "@/components/landing/LandingPhoneMockup.vue";

const features = [
  {
    title: "Учет домашней аптечки",
    description: "Ведите полный каталог препаратов с формой выпуска и дозировкой.",
    icon: mdiPill,
  },
  {
    title: "Сроки годности под контролем",
    description: "Сервис заранее предупредит, когда препарат скоро закончится или испортится.",
    icon: mdiCalendarClockOutline,
  },
  {
    title: "История приема и заметки",
    description: "Храните важные детали лечения в одном месте без бумажных записей.",
    icon: mdiStethoscope,
  },
  {
    title: "Доступ с любого устройства",
    description: "Ваша аптечка синхронизируется и всегда доступна в браузере.",
    icon: mdiTabletCellphone,
  },
];

const steps = [
  {
    title: "Создайте аккаунт",
    description: "Регистрация занимает меньше минуты.",
  },
  {
    title: "Добавьте лекарства",
    description: "Укажите форму, дозировку и схему приема.",
  },
  {
    title: "Контролируйте остатки",
    description: "Следите за сроками годности и наличием в личном кабинете.",
  },
];

const faq = [
  {
    q: "Для кого сервис?",
    a: "Для всех, кто хочет контролировать домашнюю аптечку и прием лекарств семьи.",
  },
  {
    q: "Нужно ли устанавливать приложение?",
    a: "Нет, MVP работает в браузере как веб-приложение.",
  }
];
</script>

<template>
  <div class="min-h-screen bg-slate-50">
    <header class="mx-auto flex w-full max-w-[1180px] items-center justify-between px-6 py-6 lg:px-10">
      <div class="flex items-center gap-3">

        <span class="text-2xl font-black tracking-tight">Аптечка+</span>
      </div>
      <nav class="hidden items-center gap-8 text-sm font-medium text-slate-700 md:flex">
        <a href="#features">Возможности</a>
        <a href="#how">Как это работает</a>
        <a href="#faq">FAQ</a>
      </nav>
      <div class="flex items-center gap-3">
        <RouterLink to="/login"><UiButton variant="secondary">Войти</UiButton></RouterLink>
        <RouterLink to="/register"><UiButton>Создать аккаунт</UiButton></RouterLink>
      </div>
    </header>

    <main class="mx-auto w-full max-w-[1180px] px-6 pb-16 lg:px-10">
      <section class="grid items-center gap-8 pb-12 pt-6 lg:grid-cols-2 mt-10">
        <div>
          <div class="mb-4 inline-flex items-center rounded-full bg-brand-50 px-4 py-1 text-sm font-semibold text-brand-700">
            Ваш личный помощник в здоровье
          </div>
          <h1 class="max-w-xl text-4xl font-black leading-[1.05] text-slate-900 sm:text-5xl">
            Все лекарства и здоровье семьи
            <span class="text-brand-600">под контролем</span>
          </h1>
          <p class="mt-5 max-w-lg text-lg text-slate-600">
            Храните список лекарств, следите за сроками годности и всегда держите важную информацию под рукой.
          </p>
          <div class="mt-8 flex flex-wrap items-center gap-3">
            <RouterLink to="/register"><UiButton size="lg">Начать бесплатно</UiButton></RouterLink>
            <RouterLink to="/login"><UiButton size="lg" variant="secondary">Узнать больше</UiButton></RouterLink>
          </div>
          <div class="mt-8 flex gap-10 text-sm font-semibold text-slate-700">
            <span class="inline-flex items-center gap-2"><AppIcon :path="mdiPill" :size="16" class="text-brand-600" />Препараты</span>
            <span class="inline-flex items-center gap-2"><AppIcon :path="mdiCalendarClockOutline" :size="16" class="text-brand-600" />Сроки</span>
            <span class="inline-flex items-center gap-2"><AppIcon :path="mdiHeartOutline" :size="16" class="text-brand-600" />История</span>
            <span class="inline-flex items-center gap-2"><AppIcon :path="mdiLaptop" :size="16" class="text-brand-600" />Любое устройство</span>
          </div>
        </div>

      </section>

      <Separator class="my-4 h-px bg-slate-200" />

      <section id="features" class="py-12">
        <h2 class="text-center text-4xl font-black tracking-tight text-slate-900">Всё, что нужно для заботы о себе и близких</h2>
        <div class="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <UiCard v-for="item in features" :key="item.title" class="rounded-2xl p-6">
            <div class="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
              <AppIcon :path="item.icon" />
            </div>
            <h3 class="text-lg font-bold">{{ item.title }}</h3>
            <p class="mt-2 text-sm text-slate-600">{{ item.description }}</p>
          </UiCard>
        </div>
      </section>

      <section id="how" class="py-12">
        <h2 class="text-3xl font-black text-slate-900">Как это работает</h2>
        <div class="mt-6 grid gap-4 md:grid-cols-3">
          <UiCard v-for="(item, index) in steps" :key="item.title" class="p-6">
            <p class="text-sm font-semibold text-brand-600">Шаг {{ index + 1 }}</p>
            <h3 class="mt-2 text-lg font-bold">{{ item.title }}</h3>
            <p class="mt-2 text-sm text-slate-600">{{ item.description }}</p>
          </UiCard>
        </div>
      </section>

      <section id="faq" class="py-12">
        <h2 class="text-3xl font-black text-slate-900">FAQ</h2>
        <AccordionRoot type="single" collapsible class="mt-6 space-y-3">
          <AccordionItem
            v-for="item in faq"
            :key="item.q"
            :value="item.q"
            class="overflow-hidden rounded-2xl border border-slate-200 bg-white"
          >
            <AccordionHeader>
              <AccordionTrigger class="flex w-full items-center justify-between px-5 py-4 text-left text-base font-semibold">
                {{ item.q }}
              </AccordionTrigger>
            </AccordionHeader>
            <AccordionContent class="px-5 pb-4 text-sm text-slate-600">{{ item.a }}</AccordionContent>
          </AccordionItem>
        </AccordionRoot>
      </section>

      <footer class="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 py-8 text-sm text-slate-600">
        <p>© {{ new Date().getFullYear() }} Аптечка+</p>
        <div class="flex items-center gap-4">
          <RouterLink to="/login">Войти</RouterLink>
          <RouterLink to="/register">Создать аккаунт</RouterLink>
        </div>
      </footer>
    </main>
  </div>
</template>
