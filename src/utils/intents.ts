/**
 * IntentService — equivalente a Intents do Android no ecossistema Expo.
 *
 * Encapsula deep links para apps externos: navegação em Maps, discador,
 * WhatsApp e a Share API nativa.
 */
import { Linking, Platform, Share } from 'react-native';
import type { Establishment } from '@/models/Establishment';

export class IntentService {
  /**
   * Abre o app de mapas nativo para navegar até as coordenadas.
   * iOS → Apple Maps (`maps:`); Android → `geo:`.
   */
  static async openMapsNavigation(lat: number, lng: number, name: string): Promise<void> {
    const label = encodeURIComponent(name);
    const url = Platform.select({
      ios: `maps:0,0?q=${label}@${lat},${lng}`,
      android: `geo:0,0?q=${lat},${lng}(${label})`,
      default: `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`,
    });
    await IntentService.openUrl(url, `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`);
  }

  /** Abre o discador com o telefone informado. */
  static async callPhone(phoneNumber: string): Promise<void> {
    const sanitized = phoneNumber.replace(/[^\d+]/g, '');
    await IntentService.openUrl(`tel:${sanitized}`);
  }

  /** Abre conversa no WhatsApp com mensagem opcional. */
  static async openWhatsApp(phone: string, message = ''): Promise<void> {
    const sanitized = phone.replace(/[^\d]/g, '');
    const text = encodeURIComponent(message);
    await IntentService.openUrl(
      `whatsapp://send?phone=${sanitized}&text=${text}`,
      `https://wa.me/${sanitized}?text=${text}`,
    );
  }

  /** Compartilha um estabelecimento via Share API nativa. */
  static async shareEstablishment(establishment: Establishment): Promise<void> {
    const deepLink = `foodsafe://establishment/${establishment.id}`;
    const message = `Conheça ${establishment.name} (${establishment.typeLabel}) no FoodSafe — ${establishment.address}.`;
    await Share.share({
      message: Platform.OS === 'ios' ? message : `${message}\n${deepLink}`,
      url: deepLink,
      title: establishment.name,
    });
  }

  /**
   * Abre uma URL com fallback. Se o esquema preferido não puder ser aberto
   * (ex.: app não instalado), tenta o fallback web.
   */
  private static async openUrl(url?: string, fallback?: string): Promise<void> {
    if (!url) return;
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
        return;
      }
    } catch {
      // ignora e tenta fallback
    }
    if (fallback) {
      await Linking.openURL(fallback);
    }
  }
}
