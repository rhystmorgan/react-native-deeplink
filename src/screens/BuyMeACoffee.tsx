import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useVeWorldWallet } from '@vechain/react-native-wallet-link';
import { useResponseStore, useVeWorldStore, useThemeStore } from '../stores';
import { useCallback, useEffect, useState, useMemo } from 'react';
import { PicassoUtils, AddressUtils } from '../utils';
import { makeColourSchemeFromIndex } from '../utils/Colours';
import { SvgXml } from 'react-native-svg';
import { encodeBase64 } from 'tweetnacl-util';
import {
  Address,
  Clause,
  type TransactionClause,
  VET,
} from '@vechain/sdk-core';

export const BuyMeACoffee = () => {
  const {
    connect,
    disconnect,
    signAndSendTransaction,
    generateKeyPair,
  } = useVeWorldWallet();
  const { keyPair, address, session, veWorldPublicKey, reset, setKeyPair } =
    useVeWorldStore();
  const { response, setResponse } = useResponseStore();
  const { selectedThemeIndex } = useThemeStore();
  const isConnected = !!address && !!session;
  const [coffeeCount, setCoffeeCount] = useState(1);

  // Generate dynamic color scheme based on connected wallet address and selected theme
  const colorScheme = useMemo(() => {
    if (address) {
      // Use the selected theme index (already includes offset from rerolls), defaulting to 0 if none selected
      const themeIndex = selectedThemeIndex ?? 0;
      return makeColourSchemeFromIndex(address, themeIndex);
    }
    // Default colors when not connected
    return {
      base: '#fafafa',
      contrast: '#0B0043',
      highlight: '#e2e8f0',
    };
  }, [address, selectedThemeIndex]);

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

  const handleBuyCoffee = useCallback(() => {
    setResponse('');
    if (!veWorldPublicKey || !session || !keyPair) {
      return;
    }

    // Create transaction clause to send VET (0.1 VET per coffee)
    const sendVETClauses: TransactionClause[] = [
      Clause.transferVET(
        Address.of('0x37715e9625FB048e46b7d11A9a1E8c2441ea66f5'),
        VET.of(1 * coffeeCount)
      ) as TransactionClause,
    ];

    signAndSendTransaction(
      keyPair,
      veWorldPublicKey,
      session,
      sendVETClauses
    );
  }, [
    keyPair,
    veWorldPublicKey,
    session,
    signAndSendTransaction,
    setResponse,
    coffeeCount,
  ]);

  const handleOpenTransaction = useCallback(() => {
    if (response) {
      const url = `https://explore-testnet.vechain.org/transactions/${response}`;
      Linking.openURL(url);
    }
  }, [response]);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colorScheme.base }]}>
      <View style={[styles.header, { backgroundColor: colorScheme.base }]}>
        <Text style={styles.headerTitle}>☕ Buy Me A Coffee</Text>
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
            style={[styles.connectButton, { backgroundColor: colorScheme.contrast }]}
          >
            <Text style={styles.connectButtonText}>Connect</Text>
          </TouchableOpacity>
        )}
      </View>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollViewContentContainer}
      >
        <View style={[styles.content, { backgroundColor: colorScheme.base }]}>
          {/* Coffee Purchase Section */}
          <View style={styles.coffeeCard}>
            <Text style={styles.coffeeEmoji}>☕</Text>
            <Text style={styles.cardTitle}>Support with VET</Text>
            <Text style={styles.cardDescription}>
              Buy me a coffee to support my work! Each coffee costs 1 VET.
            </Text>

            {/* Coffee Count Selector */}
            <View style={styles.counterContainer}>
              <TouchableOpacity
                onPress={() => setCoffeeCount(Math.max(1, coffeeCount - 1))}
                style={[styles.counterButton, { backgroundColor: colorScheme.contrast }]}
              >
                <Text style={styles.counterButtonText}>-</Text>
              </TouchableOpacity>
              <View style={styles.counterDisplay}>
                <Text style={[styles.counterText, { color: colorScheme.contrast }]}>{coffeeCount}</Text>
                <Text style={styles.counterLabel}>
                  {coffeeCount === 1 ? 'Coffee' : 'Coffees'}
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setCoffeeCount(coffeeCount + 1)}
                style={[styles.counterButton, { backgroundColor: colorScheme.contrast }]}
              >
                <Text style={styles.counterButtonText}>+</Text>
              </TouchableOpacity>
            </View>

            {/* Amount Display */}
            <View style={[styles.amountContainer, { backgroundColor: colorScheme.highlight }]}>
              <Text style={[styles.amountLabel, { color: '#fff' }]}>Total Amount:</Text>
              <Text style={[styles.amountValue, { color: '#fff' }]}>
                {(1 * coffeeCount).toFixed(1)} VET
              </Text>
            </View>

            {/* Buy Button */}
            <TouchableOpacity
              onPress={handleBuyCoffee}
              disabled={!isConnected}
              style={[
                styles.buyButton,
                { backgroundColor: colorScheme.contrast },
                !isConnected && styles.buyButtonDisabled,
              ]}
            >
              <Text style={styles.buyButtonText}>
                {isConnected ? '☕ Buy Coffee' : '🔒 Connect Wallet First'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Preset Amounts */}
          <View style={styles.presetsContainer}>
            <Text style={styles.presetsTitle}>Quick Select</Text>
            <View style={styles.presetsGrid}>
              {[1, 3, 5, 10].map((count) => (
                <TouchableOpacity
                  key={count}
                  onPress={() => setCoffeeCount(count)}
                  style={[
                    styles.presetButton,
                    {
                      backgroundColor:
                        coffeeCount === count
                          ? colorScheme.contrast
                          : colorScheme.highlight,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.presetButtonText,
                      { color: '#fff' },
                    ]}
                  >
                    {count} ☕
                  </Text>
                  <Text
                    style={[
                      styles.presetAmountText,
                      { color: '#fff' },
                    ]}
                  >
                    {(1 * count).toFixed(1)} VET
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Response Section */}
          {response ? (
            <TouchableOpacity
              style={styles.responseContainer}
              onPress={handleOpenTransaction}
              activeOpacity={0.7}
            >
              <View style={styles.responseHeader}>
                <Text style={styles.responseTitle}>Transaction Response</Text>
                <Text style={styles.responseIcon}>🔗</Text>
              </View>
              <Text style={styles.responseText}>{response}</Text>
              <Text style={styles.responseHint}>
                Tap to view on VeChain Explorer
              </Text>
            </TouchableOpacity>
          ) : null}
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
    backgroundColor: '#f2f2f2',
  },
  avatar: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  coffeeCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    marginTop: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  coffeeEmoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  cardDescription: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
  },
  counterContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 24,
  },
  counterButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#0B0043',
    justifyContent: 'center',
    alignItems: 'center',
  },
  counterButtonText: {
    fontSize: 24,
    color: '#fff',
    fontWeight: 'bold',
  },
  counterDisplay: {
    alignItems: 'center',
    minWidth: 80,
  },
  counterText: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#0B0043',
  },
  counterLabel: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  amountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 24,
    paddingVertical: 12,
    paddingHorizontal: 20,
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
  },
  amountLabel: {
    fontSize: 16,
    color: '#666',
  },
  amountValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0B0043',
  },
  buyButton: {
    width: '100%',
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: '#0B0043',
    alignItems: 'center',
  },
  buyButtonDisabled: {
    backgroundColor: '#ccc',
  },
  buyButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  presetsContainer: {
    marginTop: 24,
  },
  presetsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  presetsGrid: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  presetButton: {
    flex: 1,
    minWidth: '22%',
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#e2e8f0',
    alignItems: 'center',
  },
  presetButtonActive: {
    backgroundColor: '#0B0043',
  },
  presetButtonText: {
    fontSize: 20,
    marginBottom: 4,
  },
  presetButtonTextActive: {
    color: '#fff',
  },
  presetAmountText: {
    fontSize: 12,
    color: '#666',
  },
  presetAmountTextActive: {
    color: '#fff',
  },
  responseContainer: {
    marginTop: 24,
    padding: 16,
    backgroundColor: '#fff',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 2,
    borderColor: '#e0e0e0',
  },
  responseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  responseTitle: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  responseIcon: {
    fontSize: 20,
  },
  responseText: {
    fontSize: 12,
    color: '#555',
    fontFamily: 'monospace',
    marginBottom: 8,
  },
  responseHint: {
    fontSize: 12,
    color: '#999',
    fontStyle: 'italic',
    textAlign: 'center',
    marginTop: 4,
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
});

