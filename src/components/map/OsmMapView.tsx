/**
 * Mapa interativo via OpenStreetMap (Leaflet dentro de uma WebView).
 *
 * Solução 100% gratuita e sem chave de API — funciona igual no emulador
 * Android e no iPhone. Os marcadores usam a cor por restrição alimentar
 * (mesma lógica de `DIETARY_META`).
 *
 * A WebView renderiza o mapa e nos avisa, via `postMessage`, qual pin foi
 * tocado; o React Native então abre o BottomSheet de resumo.
 */
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useEffect, useMemo, useRef } from 'react';
import { Pressable, View } from 'react-native';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
import { MapLegend } from '@/components/map/MapLegend';
import { DIETARY_META, DIETARY_PRIORITY } from '@/constants/dietary';
import { Theme } from '@/constants/theme';
import type { Establishment } from '@/models/Establishment';
import type { GeoLocation } from '@/types/establishment.types';
import { LEAFLET_CSS_BASE64, LEAFLET_JS_BASE64 } from './leaflet-assets';
import { PIN_FONT_WOFF_BASE64, PIN_ICON_CHAR } from './pin-font-assets';

interface OsmMapViewProps {
  establishments: Establishment[];
  userLocation: GeoLocation;
  onSelect: (establishment: Establishment) => void;
}

/** Marcador enviado para dentro da WebView (apenas dados serializáveis). */
interface MapPin {
  id: string;
  lat: number;
  lng: number;
  name: string;
  type: string;
  color: string;
  /** Caractere da fonte de ícones (idêntico ao da legenda). '' quando sem ícone. */
  char: string;
}

/**
 * Aparência do pin: assume a restrição de MAIOR prioridade (ver
 * `DIETARY_PRIORITY`) entre as que o local possui, usando a MESMA cor e o MESMO
 * símbolo (fonte de ícones) da legenda. Ao tocar, o BottomSheet lista todas.
 */
function pinAppearance(est: Establishment): { color: string; char: string } {
  const opts = est.dietaryOptions;
  const main = DIETARY_PRIORITY.find((opt) => opts.includes(opt));
  if (main) {
    return { color: DIETARY_META[main].color, char: PIN_ICON_CHAR[main] };
  }
  return { color: Theme.colors.primary, char: '' };
}

/**
 * HTML do mapa. Recebe a localização do usuário e a lista de pins via
 * placeholders e monta o Leaflet com tiles do OpenStreetMap.
 *
 * O Leaflet (JS + CSS) é injetado INLINE a partir de `leaflet-assets.ts`
 * (base64), em vez de um CDN — assim o motor do mapa carrega mesmo sem DNS
 * para CDNs externos. Apenas os *tiles* exigem conexão de internet.
 */
function buildHtml(user: GeoLocation, pins: MapPin[]): string {
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <script>
    // Decodifica e injeta o Leaflet (CSS + JS) a partir do base64 embutido,
    // usando o atob nativo da WebView — sem depender de CDN externo.
    (function () {
      var cssEl = document.createElement('style');
      cssEl.textContent = decodeURIComponent(escape(atob('${LEAFLET_CSS_BASE64}')));
      document.head.appendChild(cssEl);
      var jsEl = document.createElement('script');
      jsEl.textContent = decodeURIComponent(escape(atob('${LEAFLET_JS_BASE64}')));
      document.head.appendChild(jsEl);
    })();
  </script>
  <style>
    /* Subset da fonte MaterialCommunityIcons embutido — mesmos glyphs da legenda. */
    @font-face {
      font-family: 'PinIcons';
      src: url(data:font/woff;base64,${PIN_FONT_WOFF_BASE64}) format('woff');
      font-weight: normal;
      font-style: normal;
    }
    html, body, #map { height: 100%; margin: 0; padding: 0; background: #E8F0EC; }
    .pin {
      width: 30px; height: 30px;
      border-radius: 50% 50% 50% 0;
      transform: rotate(-45deg);
      border: 2px solid #fff;
      box-shadow: 0 1px 4px rgba(0,0,0,0.4);
      display: flex;
      align-items: center;
      justify-content: center;
    }
    /* O ícone (caractere da fonte) é "des-rotacionado" para ficar na vertical. */
    .pin .glyph {
      font-family: 'PinIcons';
      font-size: 16px;
      line-height: 1;
      color: #fff;
      transform: rotate(45deg);
      -webkit-font-smoothing: antialiased;
    }
    .user-dot {
      width: 16px; height: 16px;
      background: ${Theme.colors.primary};
      border: 3px solid #fff;
      border-radius: 50%;
      box-shadow: 0 0 0 4px ${Theme.colors.primary}40;
    }
  </style>
</head>
<body>
  <div id="map"></div>
  <script>
    var USER = ${JSON.stringify(user)};
    var PINS = ${JSON.stringify(pins)};

    var map = L.map('map', { zoomControl: false, attributionControl: true })
      .setView([USER.latitude, USER.longitude], 14);

    // URL sem subdomínios {s} (a/b/c) — o OSM os depreciou e eles falhavam de
    // forma intermitente, deixando "quadrados em branco". keepBuffer mantém mais
    // tiles ao redor do viewport para não piscar branco ao arrastar.
    var tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      keepBuffer: 4,
      crossOrigin: true,
      attribution: '&copy; OpenStreetMap'
    }).addTo(map);

    // Se algum tile falhar (rede instável), tenta recarregá-lo uma vez em vez de
    // deixar o quadrado branco para sempre.
    tiles.on('tileerror', function (e) {
      if (e.tile && !e.tile.dataset.retried) {
        e.tile.dataset.retried = '1';
        var src = e.tile.src;
        e.tile.src = '';
        e.tile.src = src;
      }
    });

    // A WebView às vezes monta o mapa antes do container ter tamanho final, o
    // que faz o Leaflet calcular menos tiles do que cabem (quadrados em branco).
    // Recalcular o tamanho depois do layout corrige a cobertura.
    function refreshSize() { map.invalidateSize(); }
    setTimeout(refreshSize, 0);
    setTimeout(refreshSize, 300);
    window.addEventListener('resize', refreshSize);

    var userIcon = L.divIcon({ className: '', html: '<div class="user-dot"></div>', iconSize: [16, 16], iconAnchor: [8, 8] });

    // Marcador do usuário (referência guardada para atualizações futuras)
    var userMarker = L.marker([USER.latitude, USER.longitude], { icon: userIcon }).addTo(map);

    // Camada com os marcadores de estabelecimentos (recriada quando a lista muda)
    var pinLayer = L.layerGroup().addTo(map);

    function renderPins(pins) {
      pinLayer.clearLayers();
      pins.forEach(function (p) {
        var glyph = p.char ? '<span class="glyph">' + p.char + '</span>' : '';
        var icon = L.divIcon({
          className: '',
          html: '<div class="pin" style="background:' + p.color + '">' + glyph + '</div>',
          iconSize: [30, 30],
          iconAnchor: [15, 30],
        });
        L.marker([p.lat, p.lng], { icon: icon })
          .addTo(pinLayer)
          .bindTooltip(p.name + ' · ' + p.type, { direction: 'top', offset: [0, -28] })
          .on('click', function () {
            window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'select', id: p.id }));
          });
      });
    }

    renderPins(PINS);

    // Move o marcador do usuário SEM mexer na câmera (evita o mapa "pular").
    function setUser(loc) {
      USER = loc;
      userMarker.setLatLng([loc.latitude, loc.longitude]);
    }

    // Recentraliza no usuário — apenas sob ação explícita (botão).
    function centerOnUser() {
      map.flyTo([USER.latitude, USER.longitude], 15, { duration: 0.4 });
    }

    function handle(data) {
      try {
        var msg = JSON.parse(data);
        if (msg.type === 'centerOnUser') centerOnUser();
        else if (msg.type === 'setUser') setUser(msg.location);
        else if (msg.type === 'setPins') renderPins(msg.pins);
        else if (msg.type === 'invalidateSize') refreshSize();
      } catch (_) {}
    }
    document.addEventListener('message', function (e) { handle(e.data); });
    window.addEventListener('message', function (e) { handle(e.data); });
  </script>
</body>
</html>`;
}

export function OsmMapView({ establishments, userLocation, onSelect }: OsmMapViewProps) {
  const webRef = useRef<WebView>(null);
  // true depois que a WebView terminou de carregar e está pronta p/ receber msgs.
  const readyRef = useRef(false);
  // Centraliza a câmera só na PRIMEIRA localização real (1x); depois, nunca mais
  // sozinho — só pelo botão. Evita o mapa "pular" a cada atualização do GPS.
  const didAutoCenterRef = useRef(false);

  const pins = useMemo<MapPin[]>(
    () =>
      establishments.map((est) => {
        const { color, char } = pinAppearance(est);
        return {
          id: est.id,
          lat: est.location.latitude,
          lng: est.location.longitude,
          name: est.name,
          type: est.typeLabel,
          color,
          char,
        };
      }),
    [establishments],
  );

  // O HTML é construído UMA ÚNICA VEZ (na montagem). Mudanças de localização e
  // de pins são aplicadas por dentro do mapa via postMessage — assim a WebView
  // não recarrega e a câmera não "pula" sozinha quando o GPS atualiza.
  const initialHtmlRef = useRef<string | undefined>(undefined);
  const initialLocationRef = useRef<GeoLocation>(userLocation);
  if (initialHtmlRef.current === undefined) {
    initialHtmlRef.current = buildHtml(userLocation, pins);
    initialLocationRef.current = userLocation;
  }

  // Atualiza o marcador do usuário quando a localização muda (sem mexer na câmera).
  useEffect(() => {
    if (!readyRef.current) return;
    webRef.current?.postMessage(
      JSON.stringify({ type: 'setUser', location: userLocation }),
    );
    // Na primeira localização real, centraliza uma única vez.
    if (!didAutoCenterRef.current) {
      didAutoCenterRef.current = true;
      webRef.current?.postMessage(JSON.stringify({ type: 'centerOnUser' }));
    }
  }, [userLocation]);

  // Atualiza os marcadores de estabelecimentos quando a lista muda.
  useEffect(() => {
    if (!readyRef.current) return;
    webRef.current?.postMessage(JSON.stringify({ type: 'setPins', pins }));
  }, [pins]);

  function handleMessage(event: WebViewMessageEvent) {
    try {
      const msg = JSON.parse(event.nativeEvent.data);
      if (msg.type === 'select') {
        const est = establishments.find((e) => e.id === msg.id);
        if (est) onSelect(est);
      }
    } catch {
      // mensagem inesperada — ignorar
    }
  }

  function centerOnUser() {
    webRef.current?.postMessage(JSON.stringify({ type: 'centerOnUser' }));
  }

  return (
    <View className="flex-1">
      <WebView
        ref={webRef}
        originWhitelist={['*']}
        source={{ html: initialHtmlRef.current as string }}
        onMessage={handleMessage}
        onLoadEnd={() => {
          readyRef.current = true;
          // Garante que o Leaflet recalcule a cobertura de tiles agora que o
          // container já tem o tamanho final (evita quadrados em branco).
          webRef.current?.postMessage(JSON.stringify({ type: 'invalidateSize' }));
          // Sincroniza o estado atual caso tenha mudado durante o carregamento.
          webRef.current?.postMessage(
            JSON.stringify({ type: 'setUser', location: userLocation }),
          );
          webRef.current?.postMessage(JSON.stringify({ type: 'setPins', pins }));
          // Se o GPS já tinha resolvido antes da WebView ficar pronta, a câmera
          // ainda está na localização inicial — centraliza uma vez no real.
          const init = initialLocationRef.current;
          const moved =
            userLocation.latitude !== init.latitude ||
            userLocation.longitude !== init.longitude;
          if (moved && !didAutoCenterRef.current) {
            didAutoCenterRef.current = true;
            webRef.current?.postMessage(JSON.stringify({ type: 'centerOnUser' }));
          }
        }}
        // Evita scroll/zoom da página inteira; o Leaflet cuida do gesto no mapa.
        scrollEnabled={false}
        bounces={false}
        style={{ flex: 1, backgroundColor: '#E8F0EC' }}
      />

      {/* Legenda fixa: o que cada cor/ícone do pin significa (sem precisar tocar) */}
      <MapLegend />

      {/* Botão centralizar no usuário */}
      <Pressable
        onPress={centerOnUser}
        className="absolute bottom-8 right-md h-12 w-12 items-center justify-center rounded-full bg-surface active:opacity-80"
        style={{ elevation: 4 }}
        accessibilityRole="button"
        accessibilityLabel="Centralizar no meu local"
      >
        <MaterialCommunityIcons name="crosshairs-gps" size={22} color={Theme.colors.primary} />
      </Pressable>
    </View>
  );
}
