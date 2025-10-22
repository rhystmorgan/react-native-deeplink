import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useVeWorldWallet } from '@vechain/react-native-wallet-link';
import { useResponseStore, useVeWorldStore, useThemeStore } from '../stores';
import { useCallback, useEffect, useState, useMemo } from 'react';
import { PicassoUtils, AddressUtils } from '../utils';
import { makeColourSchemeFromIndex } from '../utils/Colours';
import { SvgXml } from 'react-native-svg';
import { encodeBase64 } from 'tweetnacl-util';

export const ThemePicker = () => {
  const navigation = useNavigation<any>();
  const { connect, disconnect, generateKeyPair } = useVeWorldWallet();
  const { keyPair, address, session, veWorldPublicKey, reset, setKeyPair } =
    useVeWorldStore();
  const { setResponse } = useResponseStore();
  const { selectedThemeIndex, setSelectedThemeIndex } = useThemeStore();
  const isConnected = !!address && !!session;
  const [selectedTheme, setSelectedTheme] = useState(selectedThemeIndex ?? 1);
  const [themeOffset, setThemeOffset] = useState(0);

  // Default color scheme
  const defaultScheme = {
    base: '#fafafa',
    contrast: '#0B0043',
    highlight: '#e2e8f0',
  };

  // Generate 4 different color schemes based on different starting indices + offset
  const themes = useMemo(() => {
    if (address) {
      return [
        makeColourSchemeFromIndex(address, themeOffset + 0),
        makeColourSchemeFromIndex(address, themeOffset + 1),
        makeColourSchemeFromIndex(address, themeOffset + 2),
        makeColourSchemeFromIndex(address, themeOffset + 3),
      ];
    }
    // Default colors when not connected
    return [defaultScheme, defaultScheme, defaultScheme, defaultScheme];
  }, [address, themeOffset]);

  // Get the currently selected theme with fallback to default
  const currentTheme = themes[selectedTheme - 1] || defaultScheme;

  useEffect(() => {
    if (!keyPair) {
      const newKeyPair = generateKeyPair();
      setKeyPair({
        secretKey: encodeBase64(newKeyPair.secretKey),
        publicKey: encodeBase64(newKeyPair.publicKey),
      });
    }
  }, [keyPair, setKeyPair, generateKeyPair]);

  const handleConnect = useCallback(() => {
    if (!keyPair) {
      console.log('keyPair not found');
      return;
    }
    connect(keyPair.publicKey);
  }, [keyPair, connect]);

  const handleDisconnect = useCallback(() => {
    if (!veWorldPublicKey || !session || !keyPair) {
      console.log('keyPair not found');
      return;
    }
    disconnect(keyPair, veWorldPublicKey, session);
  }, [keyPair, veWorldPublicKey, session, disconnect]);

  const handleThemeSelect = useCallback((themeNum: number) => {
    setSelectedTheme(themeNum);
    // Store the actual index including the offset (themeNum is 1-4, so subtract 1)
    const actualIndex = themeOffset + (themeNum - 1);
    setSelectedThemeIndex(actualIndex);
  }, [setSelectedThemeIndex, themeOffset]);

  const handleReroll = useCallback(() => {
    setThemeOffset(prev => prev + 4);
  }, []);

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: currentTheme.base }]}
    >
      <View style={[styles.header, { backgroundColor: currentTheme.base }]}>
        <Text style={styles.headerTitle}>🎨 Theme Picker</Text>
        {isConnected ? (
          <TouchableOpacity
            onPress={handleDisconnect}
            style={[styles.connectedSection]}
          >
            <SvgXml
              width={20}
              height={20}
              xml={PicassoUtils.getPicassoImgSrc(address)}
              style={styles.avatar}
            />
            <Text>{AddressUtils.humanAddress(address)}</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            onPress={handleConnect}
            style={[
              styles.connectButton,
              { backgroundColor: currentTheme.contrast },
            ]}
          >
            <Text style={styles.connectButtonText}>Connect</Text>
          </TouchableOpacity>
        )}
      </View>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollViewContentContainer}
      >
        <View style={[styles.content, { backgroundColor: currentTheme.base }]}>
          {/* Theme Info Section */}
          <View style={styles.infoCard}>
            <Text style={styles.infoTitle}>
              {isConnected
                ? 'Your Personalized Themes'
                : 'Connect to See Your Themes'}
            </Text>
            <Text style={styles.infoDescription}>
              {isConnected
                ? 'Each theme is generated from your unique wallet address. Select a theme to preview it!'
                : 'Connect your wallet to generate unique color themes based on your address.'}
            </Text>
          </View>

          {/* Current Theme Preview */}
          <View style={[styles.previewCard, { backgroundColor: '#fff' }]}>
            <Text style={styles.previewTitle}>
              Theme {selectedTheme} Preview
            </Text>
            <View style={styles.colorSwatchContainer}>
              <View style={styles.colorSwatchItem}>
                <View
                  style={[
                    styles.colorSwatch,
                    { backgroundColor: currentTheme.base },
                  ]}
                />
                <Text style={styles.colorLabel}>Base</Text>
                <Text style={styles.colorValue}>{currentTheme.base}</Text>
              </View>
              <View style={styles.colorSwatchItem}>
                <View
                  style={[
                    styles.colorSwatch,
                    { backgroundColor: currentTheme.contrast },
                  ]}
                />
                <Text style={styles.colorLabel}>Contrast</Text>
                <Text style={styles.colorValue}>{currentTheme.contrast}</Text>
              </View>
              <View style={styles.colorSwatchItem}>
                <View
                  style={[
                    styles.colorSwatch,
                    { backgroundColor: currentTheme.highlight },
                  ]}
                />
                <Text style={styles.colorLabel}>Highlight</Text>
                <Text style={styles.colorValue}>{currentTheme.highlight}</Text>
              </View>
            </View>
          </View>

          {/* Theme Selection Buttons */}
          <View style={styles.themesContainer}>
            <Text style={styles.themesTitle}>Select a Theme</Text>
            <View style={styles.themesGrid}>
              {[1, 2, 3, 4].map((themeNum) => {
                const theme = themes[themeNum - 1] || defaultScheme;
                const isSelected = selectedTheme === themeNum;
                return (
                  <TouchableOpacity
                    key={themeNum}
                    onPress={() => handleThemeSelect(themeNum)}
                    style={[
                      styles.themeButton,
                      {
                        backgroundColor: theme.base,
                        borderColor: isSelected
                          ? theme.contrast
                          : 'transparent',
                        borderWidth: isSelected ? 3 : 1,
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.themeButtonInner,
                        { backgroundColor: theme.contrast },
                      ]}
                    >
                      <Text style={styles.themeButtonNumber}>{themeNum}</Text>
                    </View>
                    <View style={styles.themeMiniSwatches}>
                      <View
                        style={[
                          styles.themeMiniSwatch,
                          { backgroundColor: theme.base },
                        ]}
                      />
                      <View
                        style={[
                          styles.themeMiniSwatch,
                          { backgroundColor: theme.contrast },
                        ]}
                      />
                      <View
                        style={[
                          styles.themeMiniSwatch,
                          { backgroundColor: theme.highlight },
                        ]}
                      />
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Demo UI Elements */}
          <View style={styles.demoContainer}>
            <Text style={styles.demoTitle}>Theme in Action</Text>
            <View style={styles.demoCard}>
              <TouchableOpacity
                style={[
                  styles.demoButton,
                  { backgroundColor: currentTheme.contrast },
                ]}
              >
                <Text style={styles.demoButtonText}>Primary Button</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.demoButton,
                  { backgroundColor: currentTheme.highlight },
                ]}
              >
                <Text style={styles.demoButtonText}>Secondary Button</Text>
              </TouchableOpacity>
              <View
                style={[
                  styles.demoInfoBox,
                  { backgroundColor: currentTheme.base },
                ]}
              >
                <Text style={styles.demoInfoText}>
                  This is how your theme looks in the app!
                </Text>
              </View>
            </View>
          </View>

          {/* Reroll Button */}
          <View style={styles.rerollContainer}>
            <TouchableOpacity
              onPress={handleReroll}
              disabled={!isConnected}
              style={[
                styles.rerollButton,
                {
                  backgroundColor: isConnected ? currentTheme.highlight : '#ccc',
                  borderColor: currentTheme.contrast,
                },
                !isConnected && styles.rerollButtonDisabled,
              ]}
            >
              <Text style={styles.rerollButtonText}>
                🎲 Reroll Themes
              </Text>
            </TouchableOpacity>
            <Text style={styles.rerollHint}>
              Generate 4 new color combinations
            </Text>
          </View>

          {/* Apply Theme Button */}
          <View style={styles.applyContainer}>
            <TouchableOpacity
              onPress={() => navigation.navigate('BuyMeACoffee')}
              style={[
                styles.applyButton,
                { backgroundColor: currentTheme.contrast },
              ]}
            >
              <Text style={styles.applyButtonText}>
                ✨ See Theme in Buy Me A Coffee
              </Text>
            </TouchableOpacity>
            <Text style={styles.applyHint}>
              Your selected theme will be applied across the app
            </Text>
          </View>
        </View>
      </ScrollView>
      {/* Footer */}
      <View style={styles.resetButtonContainer}>
        <TouchableOpacity
          disabled={!keyPair}
          onPress={() => {
            reset();
            setResponse('');
          }}
          style={styles.resetButton}
        >
          <Text style={styles.resetButtonText}>Reset</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fafafa',
  },
  scrollView: {
    flex: 1,
  },
  scrollViewContentContainer: {
    flexGrow: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fafafa',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  connectButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: '#0B0043',
  },
  connectButtonText: {
    fontSize: 14,
    fontWeight: 'semibold',
    color: '#fff',
  },
  connectedSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 10,
    gap: 8,
    backgroundColor: '#edf2f7',
    borderRadius: 32,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  avatar: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  infoCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    marginTop: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  infoTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  infoDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  previewCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    marginTop: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  previewTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  colorSwatchContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    gap: 12,
  },
  colorSwatchItem: {
    alignItems: 'center',
    flex: 1,
  },
  colorSwatch: {
    width: 80,
    height: 80,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  colorLabel: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  colorValue: {
    fontSize: 10,
    color: '#666',
  },
  themesContainer: {
    marginTop: 24,
  },
  themesTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  themesGrid: {
    flexDirection: 'row',
    gap: 12,
    flexWrap: 'wrap',
  },
  themeButton: {
    flex: 1,
    minWidth: '45%',
    aspectRatio: 1,
    borderRadius: 16,
    padding: 16,
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  themeButtonInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  themeButtonNumber: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
  },
  themeMiniSwatches: {
    flexDirection: 'row',
    gap: 4,
    marginTop: 8,
  },
  themeMiniSwatch: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#fff',
  },
  demoContainer: {
    marginTop: 24,
  },
  demoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  demoCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  demoButton: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  demoButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  demoInfoBox: {
    padding: 16,
    borderRadius: 12,
    marginTop: 8,
  },
  demoInfoText: {
    fontSize: 14,
    color: '#333',
    textAlign: 'center',
  },
  resetButtonContainer: {
    padding: 16,
  },
  resetButton: {
    padding: 16,
    borderRadius: 12,
    borderColor: 'darkred',
    borderWidth: 1,
    alignContent: 'center',
    alignItems: 'center',
    justifyContent: 'center',
  },
  resetButtonText: {
    fontSize: 14,
    fontWeight: 'semibold',
    color: 'darkred',
  },
  rerollContainer: {
    marginTop: 24,
    alignItems: 'center',
    gap: 8,
  },
  rerollButton: {
    width: '100%',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 3,
  },
  rerollButtonDisabled: {
    opacity: 0.5,
  },
  rerollButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  rerollHint: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    marginTop: 4,
  },
  applyContainer: {
    marginTop: 16,
    alignItems: 'center',
    gap: 8,
  },
  applyButton: {
    width: '100%',
    paddingVertical: 18,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  applyButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  applyHint: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    marginTop: 8,
  },
});

