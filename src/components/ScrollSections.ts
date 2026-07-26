import { config } from '../config';
import { flipNumber, initScrollAnimations } from '../animations/gsapAnimations';
import { $ } from '../animations/utils';
import { Calendar, Clock, MapPin } from 'lucide';
import { iconToElement } from './icons';
import { resolveMapTarget } from '../utils/mapNavigation';

type LucideIcon = Parameters<typeof iconToElement>[0];

/** Countdown taymer */
export class Countdown {
  private targetDate: Date;
  private intervalId: ReturnType<typeof setInterval> | null = null;

  constructor() {
    this.targetDate = new Date(config.wedding.countdownDate);
    this.populateLabels();
    this.start();
  }

  private populateLabels(): void {
    const { texts } = config;
    const labels: Record<string, string> = {
      'label-days': texts.days,
      'label-hours': texts.hours,
      'label-minutes': texts.minutes,
      'label-seconds': texts.seconds,
    };

    Object.entries(labels).forEach(([id, text]) => {
      const el = $(`#${id}`);
      if (el) el.textContent = text;
    });

    const title = $('#countdown-title');
    const subtitle = $('#countdown-subtitle');
    if (title) title.textContent = texts.countdownTitle;
    if (subtitle) subtitle.textContent = texts.countdownSubtitle;
  }

  private start(): void {
    this.update();
    this.intervalId = setInterval(() => this.update(), 1000);
  }

  private update(): void {
    const now = new Date();
    const diff = this.targetDate.getTime() - now.getTime();

    if (diff <= 0) {
      this.setValues(0, 0, 0, 0);
      return;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    this.setValues(days, hours, minutes, seconds);
  }

  private setValues(days: number, hours: number, minutes: number, seconds: number): void {
    const pad = (n: number) => String(n).padStart(2, '0');

    const daysEl = $('#countdown-days');
    const hoursEl = $('#countdown-hours');
    const minutesEl = $('#countdown-minutes');
    const secondsEl = $('#countdown-seconds');

    if (daysEl) flipNumber(daysEl, pad(days));
    if (hoursEl) flipNumber(hoursEl, pad(hours));
    if (minutesEl) flipNumber(minutesEl, pad(minutes));
    if (secondsEl) flipNumber(secondsEl, pad(seconds));
  }

  destroy(): void {
    if (this.intervalId) clearInterval(this.intervalId);
  }
}

/** Lucide icon SVG yaratish */
function iconToSvg(IconComponent: LucideIcon, size = 24): SVGElement {
  return iconToElement(IconComponent, { width: size, height: size });
}

/** To'y ma'lumotlari bo'limi */
export function initInfoSection(): void {
  const { wedding, texts } = config;

  const dateLabel = $('#info-date-label');
  const dateValue = $('#info-date-value');
  const timeLabel = $('#info-time-label');
  const timeValue = $('#info-time-value');
  const venueLabel = $('#info-venue-label');
  const venueValue = $('#info-venue-value');
  const venueAddress = $('#info-venue-address');

  if (dateLabel) dateLabel.textContent = texts.dateLabel;
  if (dateValue) dateValue.textContent = wedding.dateDisplay;
  if (timeLabel) timeLabel.textContent = texts.timeLabel;
  if (timeValue) timeValue.textContent = wedding.time;
  if (venueLabel) venueLabel.textContent = texts.venueLabel;
  if (venueValue) venueValue.textContent = wedding.venue;
  if (venueAddress) venueAddress.textContent = wedding.venueAddress;

  const dateIcon = $('#info-date-icon');
  const timeIcon = $('#info-time-icon');
  const venueIcon = $('#info-venue-icon');

  if (dateIcon) dateIcon.appendChild(iconToSvg(Calendar));
  if (timeIcon) timeIcon.appendChild(iconToSvg(Clock));
  if (venueIcon) venueIcon.appendChild(iconToSvg(MapPin));

  const mapsBtn = $('#maps-link-btn') as HTMLAnchorElement;
  const mapsText = $('#maps-link-text');
  if (mapsBtn) mapsBtn.href = wedding.yandexMapsWebUrl;
  if (mapsText) mapsText.textContent = texts.openMaps;
}

/** Xarita bo'limi */
export function initMapSection(): void {
  const { wedding, texts } = config;

  const iframe = $('#google-map') as HTMLIFrameElement;
  if (iframe) iframe.src = wedding.googleMapsEmbed;

  const mapOpenLink = $('#map-open-link') as HTMLAnchorElement;
  const mapsBtn = $('#maps-link-btn') as HTMLAnchorElement;
  const navBtn = $('#navigator-btn') as HTMLAnchorElement;
  const navText = $('#navigator-text');

  const launchMap = (event: Event) => {
    event.preventDefault();

    const target = resolveMapTarget({
      userAgent: navigator.userAgent,
      preferredProvider: 'yandex',
      googleMapsUrl: wedding.googleMapsUrl,
      googleMapsAppUrl: wedding.googleMapsAppUrl,
      yandexMapsUrl: wedding.yandexMapsUrl,
      yandexMapsWebUrl: wedding.yandexMapsWebUrl,
    });

    window.location.href = target.url;
  };

  if (mapOpenLink) {
    mapOpenLink.href = wedding.yandexMapsWebUrl;
    mapOpenLink.addEventListener('click', launchMap);
  }
  if (mapsBtn) {
    mapsBtn.href = wedding.yandexMapsWebUrl;
    mapsBtn.addEventListener('click', launchMap);
  }
  if (navBtn) {
    navBtn.href = wedding.yandexMapsWebUrl;
    navBtn.addEventListener('click', launchMap);
  }
  if (navText) navText.textContent = texts.openNavigator;
}

/** RSVP bo'limi */
export class RSVP {
  constructor() {
    this.init();
  }

  private init(): void {
    const form = $('#rsvp-form') as HTMLFormElement;
    if (!form) return;

    const { wedding } = config;
    if (wedding.googleForm.enabled && wedding.googleForm.actionUrl) {
      form.method = 'POST';
      form.action = wedding.googleForm.actionUrl;
      form.target = 'rsvp-iframe';

      const hiddenFields = [
        { id: 'rsvp-hidden-name', fieldName: wedding.googleForm.fieldName },
        { id: 'rsvp-hidden-guests', fieldName: wedding.googleForm.fieldGuests },
        { id: 'rsvp-hidden-attending', fieldName: wedding.googleForm.fieldAttending },
        { id: 'rsvp-hidden-message', fieldName: wedding.googleForm.fieldMessage },
      ];

      hiddenFields.forEach(({ id, fieldName }) => {
        let input = form.querySelector(`#${id}`) as HTMLInputElement | null;
        if (!input) {
          input = document.createElement('input');
          input.type = 'hidden';
          input.id = id;
          form.appendChild(input);
        }
        input.name = fieldName;
      });
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      this.handleSubmit(form);
    });
  }

  private handleSubmit(form: HTMLFormElement): void {
    const name = ($('#rsvp-name') as HTMLInputElement).value.trim();
    const guests = ($('#rsvp-guests') as HTMLInputElement).value.trim();
    const attendingInput = form.querySelector('input[name="rsvp-attending"]:checked') as HTMLInputElement | null;
    const message = ($('#rsvp-message') as HTMLTextAreaElement).value.trim();

    if (!name || !attendingInput) {
      this.showFormError(form, 'Iltimos, ismingizni va qatnashish javobini kiriting.');
      return;
    }

    const attending = attendingInput.value;
    const attendingText = attending === 'yes' ? 'Ha, men kelaman' : 'Afsuski, men kela olmayman';
    const guestCount = guests ? `${guests} ta` : '0 ta';

    const googleFormConfig = config.wedding.googleForm;
    if (googleFormConfig.enabled && googleFormConfig.actionUrl) {
      const hiddenName = form.querySelector('#rsvp-hidden-name') as HTMLInputElement | null;
      const hiddenGuests = form.querySelector('#rsvp-hidden-guests') as HTMLInputElement | null;
      const hiddenAttending = form.querySelector('#rsvp-hidden-attending') as HTMLInputElement | null;
      const hiddenMessage = form.querySelector('#rsvp-hidden-message') as HTMLInputElement | null;

      if (hiddenName) hiddenName.value = name;
      if (hiddenGuests) hiddenGuests.value = guests;
      if (hiddenAttending) hiddenAttending.value = attending;
      if (hiddenMessage) hiddenMessage.value = message;

      form.submit();
    }

    const resultCard = document.createElement('div');
    resultCard.className = 'glass-card rsvp-result';
    resultCard.innerHTML = `
      <h3 class="section-title font-display">Javob uchun rahmat!</h3>
      <p class="section-subtitle font-sans">Sizning javobingiz qabul qilindi.</p>
      <div class="rsvp-summary font-sans">
        <p>${attendingText}.</p>
        <p>Keltiradigan mehmonlar: ${guestCount}.</p>
        ${message ? `<p>Sizning xabaringiz: ${this.escapeHtml(message)}</p>` : ''}
      </div>
    `;

    form.replaceWith(resultCard);
    // This only saves the RSVP response in the guest's browser localStorage.
    // To collect responses from all guests, you need a backend service
    // or external form integration that stores submissions on a server.
    localStorage.setItem('taklifnoma-rsvp', JSON.stringify({ name, guests: guestCount, attending, message }));
  }

  private showFormError(form: HTMLFormElement, message: string): void {
    let errorEl = form.querySelector('.rsvp-error') as HTMLElement | null;
    if (!errorEl) {
      errorEl = document.createElement('p');
      errorEl.className = 'rsvp-error font-sans';
      form.prepend(errorEl);
    }
    errorEl.textContent = message;
    setTimeout(() => {
      errorEl?.remove();
    }, 4000);
  }

  private escapeHtml(text: string): string {
    return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
}

/** Footer bo'limi */
export function initFooter(): void {
  const { couple, wedding, texts } = config;

  const footerText = $('#footer-text');
  const footerGroom = $('#footer-groom');
  const footerBride = $('#footer-bride');
  const footerDate = $('#footer-date');

  if (footerText) footerText.textContent = texts.footer;
  if (footerGroom) footerGroom.textContent = couple.groomShort;
  if (footerBride) footerBride.textContent = couple.brideShort;
  if (footerDate) footerDate.textContent = wedding.dateDisplay;
}

/** Barcha scroll bo'limlarini ishga tushirish */
export function initScrollSections(): void {
  initInfoSection();
  initMapSection();
  initFooter();
  initScrollAnimations();
  new Countdown();
  new RSVP();
}
