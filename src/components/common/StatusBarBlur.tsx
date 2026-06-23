/**
 * Faixa desfocada atrás da status bar do sistema (hora, câmera, wifi…).
 *
 * Usada em telas de conteúdo "full-bleed" (Mapa, detalhe do estabelecimento)
 * onde o conteúdo sobe até o topo e ficaria por baixo dos indicadores do
 * celular. O blur garante contraste e legibilidade sem esconder o conteúdo.
 */
import { BlurView } from 'expo-blur';
import { Platform, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface StatusBarBlurProps {
  /** Intensidade do desfoque (0–100). */
  intensity?: number;
  /**
   * `light` para fundos claros (status bar escura) — ex.: Mapa.
   * `dark` para fundos com foto/escuros (status bar clara) — ex.: detalhe.
   */
  tint?: 'light' | 'dark';
}

export function StatusBarBlur({ intensity = 80, tint = 'light' }: StatusBarBlurProps) {
  const insets = useSafeAreaInsets();

  // Sem recorte (notch/ilha) não há nada para cobrir.
  if (insets.top === 0) return null;

  // Queremos um blur FORTE do conteúdo atrás — não um retângulo opaco. Por isso
  // o "véu" é só um leve tingimento para manter contraste dos ícones do sistema,
  // deixando o desfoque ser o efeito principal.
  const veil =
    tint === 'dark' ? 'rgba(26,32,44,0.12)' : 'rgba(248,249,250,0.12)';

  return (
    <View
      pointerEvents="none"
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: insets.top,
        zIndex: 10,
        elevation: 10,
      }}
    >
      <BlurView
        intensity={intensity}
        tint={tint}
        // Android: força o blur real (em vez do fallback semi-opaco).
        experimentalBlurMethod={Platform.OS === 'android' ? 'dimezisBlurView' : undefined}
        style={{ flex: 1, backgroundColor: veil }}
      />
    </View>
  );
}
