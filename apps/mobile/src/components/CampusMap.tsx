// Güvenli, Açık/Koyu Tema Uyumlu, Yeniden Yüklemesiz Kampüs Haritası (Native WebView + Web Iframe Leaflet, XSS Korumalı)
import React, { useEffect, useMemo, useRef } from 'react';
import { Platform, StyleSheet, View, type ViewStyle } from 'react-native';
import { WebView, type WebViewMessageEvent, type WebViewProps } from 'react-native-webview';
import { RADII } from '../design-system';
import { useCampusTheme } from '../store/themeStore';

interface CampusMapProps {
  lat: number;
  lng: number;
  markerTitle?: string;
  interactive?: boolean;
  onSelectLocation?: (coords: { lat: number; lng: number }) => void;
  style?: ViewStyle;
}

export const CampusMap: React.FC<CampusMapProps> = ({
  lat,
  lng,
  markerTitle = 'Kampüs Noktası',
  interactive = true,
  onSelectLocation,
  style,
}) => {
  const { isDark, colors } = useCampusTheme();
  const webViewRef = useRef<WebView<WebViewProps> | null>(null);
  const iframeRef = useRef<{ contentWindow?: { postMessage?: (msg: unknown, origin: string) => void } } | null>(null);

  const initialHtml = useMemo(() => {
    const tileUrl =
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}';
    const darkTileFilter = isDark
      ? '.leaflet-tile-pane{filter:invert(100%) hue-rotate(180deg) brightness(92%) contrast(92%);}'
      : '';

    const safePayload = JSON.stringify({
      lat,
      lng,
      title: markerTitle,
      interactive,
      accent: colors.coral,
      bg: colors.surface,
      tileUrl,
    });

    return `<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <style>
    html,body,#map{margin:0;padding:0;width:100%;height:100%;background:${colors.surface};}
    .leaflet-control-attribution{font-size:9px;opacity:0.7;}
    ${darkTileFilter}
    .pin{width:20px;height:20px;border-radius:50%;background:${colors.coral};border:3px solid #fff;box-shadow:0 3px 10px rgba(0,0,0,0.35);}
  </style>
</head>
<body>
  <div id="map"></div>
  <script>
    const cfg = ${safePayload};
    const map = L.map('map', {
      zoomControl: cfg.interactive,
      dragging: cfg.interactive,
      touchZoom: cfg.interactive,
      scrollWheelZoom: cfg.interactive
    }).setView([cfg.lat, cfg.lng], 15);
    L.tileLayer(cfg.tileUrl, { maxZoom: 19, attribution: '&copy; Esri &amp; Contributors' }).addTo(map);
    const icon = L.divIcon({ className: 'pin', iconSize: [20, 20], iconAnchor: [10, 10] });
    let marker = L.marker([cfg.lat, cfg.lng], { icon }).addTo(map);
    if (cfg.title) {
      const popupEl = document.createElement('span');
      popupEl.textContent = cfg.title;
      marker.bindPopup(popupEl);
    }
    window.setCampusPin = function(nextLat, nextLng, nextTitle) {
      marker.setLatLng([nextLat, nextLng]);
      if (nextTitle) {
        const el = document.createElement('span');
        el.textContent = nextTitle;
        marker.bindPopup(el);
      }
      map.panTo([nextLat, nextLng]);
    };
    window.addEventListener('message', function(ev) {
      if (ev && ev.data && ev.data.type === 'campus_set_pin') {
        window.setCampusPin(ev.data.lat, ev.data.lng, ev.data.title);
      }
    });
    if (cfg.interactive) {
      map.on('click', function(e) {
        marker.setLatLng([e.latlng.lat, e.latlng.lng]);
        const payload = {
          type: 'campus_map_select',
          lat: Number(e.latlng.lat.toFixed(6)),
          lng: Number(e.latlng.lng.toFixed(6))
        };
        if (window.ReactNativeWebView) {
          window.ReactNativeWebView.postMessage(JSON.stringify(payload));
        } else if (window.parent && window.parent !== window) {
          window.parent.postMessage(payload, '*');
        }
      });
    }
  </script>
</body>
</html>`;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isDark, interactive]);

  // Koordinat değiştiğinde tüm haritayı yeniden yüklemek yerine yalnızca pini günceller
  useEffect(() => {
    if (Platform.OS === 'web') {
      iframeRef.current?.contentWindow?.postMessage?.(
        { type: 'campus_set_pin', lat: Number(lat), lng: Number(lng), title: markerTitle },
        '*',
      );
      return;
    }
    const script = `window.setCampusPin && window.setCampusPin(${Number(lat)}, ${Number(lng)}, ${JSON.stringify(markerTitle)}); true;`;
    webViewRef.current?.injectJavaScript(script);
  }, [lat, lng, markerTitle]);

  // Web iframe'den gelen konum seçim mesajlarını dinle
  useEffect(() => {
    if (Platform.OS !== 'web' || !onSelectLocation) return;
    const onMsg = (ev: MessageEvent) => {
      const data = ev.data as { type?: string; lat?: number; lng?: number } | null;
      if (data?.type === 'campus_map_select' && typeof data.lat === 'number' && typeof data.lng === 'number') {
        onSelectLocation({ lat: data.lat, lng: data.lng });
      }
    };
    globalThis.addEventListener?.('message', onMsg as EventListener);
    return () => globalThis.removeEventListener?.('message', onMsg as EventListener);
  }, [onSelectLocation]);

  const handleMessage = (event: WebViewMessageEvent) => {
    try {
      const data = JSON.parse(event.nativeEvent.data) as { type?: string; lat?: number; lng?: number };
      if (
        (data.type === 'campus_map_select' || data.type === 'select') &&
        typeof data.lat === 'number' &&
        typeof data.lng === 'number'
      ) {
        onSelectLocation?.({ lat: data.lat, lng: data.lng });
      }
    } catch {
      // yoksay
    }
  };

  if (Platform.OS === 'web') {
    return (
      <View style={[styles.container, { borderColor: colors.border, backgroundColor: colors.surface }, style]}>
        {React.createElement('iframe', {
          ref: iframeRef,
          srcDoc: initialHtml,
          title: markerTitle,
          sandbox: 'allow-scripts',
          style: { width: '100%', height: '100%', border: 'none', display: 'block' },
        })}
      </View>
    );
  }

  return (
    <View style={[styles.container, { borderColor: colors.border }, style]}>
      <WebView
        ref={webViewRef}
        source={{ html: initialHtml }}
        onMessage={handleMessage}
        originWhitelist={['https://*', 'about:blank']}
        javaScriptEnabled
        scrollEnabled={false}
        style={styles.webview}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { height: 210, borderRadius: RADII.lg, overflow: 'hidden', borderWidth: 1 },
  webview: { flex: 1, backgroundColor: 'transparent' },
});
