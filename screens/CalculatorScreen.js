import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  LayoutAnimation,
  UIManager,
  Animated,
  StatusBar as RNStatusBar,
  Image,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as Clipboard from 'expo-clipboard';

// Enable Android LayoutAnimations
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export default function CalculatorScreen() {
  // Input State
  const [higher, setHigher] = useState('');
  const [cutOff, setCutOff] = useState('');
  const [lower, setLower] = useState('');
  const [base, setBase] = useState('0.7');
  const [interval, setInterval] = useState('0.1');

  // UI State
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showAccordion, setShowAccordion] = useState(false);
  const [warning, setWarning] = useState('');

  // Results State
  const [stepA, setStepA] = useState('---');
  const [stepB, setStepB] = useState('---');
  const [stepC, setStepC] = useState('---');
  const [calculation, setCalculation] = useState('---');
  const [ecd, setEcd] = useState('---');

  // Toast animation reference
  const toastY = useRef(new Animated.Value(100)).current;
  const toastOpacity = useRef(new Animated.Value(0)).current;

  // Run calculation whenever inputs change
  useEffect(() => {
    calculate();
  }, [higher, cutOff, lower, base, interval]);

  const calculate = () => {
    // Clear warning
    setWarning('');

    const h = parseFloat(higher);
    const c = parseFloat(cutOff);
    const l = parseFloat(lower);
    const b = parseFloat(base) || 0;
    const i = parseFloat(interval) || 0.1;

    // If any input is empty, reset display
    if (isNaN(h) || isNaN(c) || isNaN(l)) {
      resetResults();
      return;
    }

    // Validations
    if (h <= l) {
      setWarning('Higher Value must be strictly greater than Lower Value.');
      resetResults();
      return;
    }

    if (c > h || c < l) {
      setWarning('Cut Off must lie between Lower Value and Higher Value.');
      resetResults();
      return;
    }

    if (i <= 0) {
      setWarning('Step Interval must be greater than zero.');
      resetResults();
      return;
    }

    // Mathematical steps
    const aVal = h - l;
    const bVal = aVal / i;
    const cVal = h - c;

    if (bVal === 0) {
      setWarning('Calculation error: Division by zero.');
      resetResults();
      return;
    }

    const calcVal = cVal / bVal;
    const ecdVal = b + calcVal;

    // Update state
    setStepA(formatNum(aVal));
    setStepB(formatNum(bVal));
    setStepC(formatNum(cVal));
    setCalculation(formatNum(calcVal, 5));
    setEcd(formatNum(ecdVal, 5));
  };

  const formatNum = (num, decimals = 2) => {
    if (isNaN(num)) return '---';
    const factor = Math.pow(10, decimals);
    const rounded = Math.round((num + Number.EPSILON) * factor) / factor;
    return rounded.toFixed(decimals);
  };

  const resetResults = () => {
    setStepA('---');
    setStepB('---');
    setStepC('---');
    setCalculation('---');
    setEcd('---');
  };

  const handleReset = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setHigher('');
    setCutOff('');
    setLower('');
    setBase('0.7');
    setInterval('0.1');
    setWarning('');
    resetResults();
  };

  const handleCopyReport = async () => {
    if (!higher || !cutOff || !lower || ecd === '---') {
      setWarning('Please complete the calculation before copying a report.');
      return;
    }

    const reportText = 
`--- CASE DEPTH CALCULATION REPORT ---
Inputs:
  Higher Value Distance = ${base} mm
  Higher Value          = ${higher} HV
  Cut Off               = ${cutOff} HV
  Lower Value           = ${lower} HV
  Step Interval         = ${interval} mm

Calculation Details:
  Step A (Higher - Lower)     = ${stepA === '---' ? '---' : `${stepA} HV`}
  Step B (Step A / Interval)  = ${stepB === '---' ? '---' : `${stepB} HV/mm`}
  Step C (Higher - Cut Off)   = ${stepC === '---' ? '---' : `${stepC} HV`}
  Calculation (Step C / B)    = ${calculation === '---' ? '---' : `${calculation} mm`}

Result:
  Effective Case Depth (ECD) = ${ecd} mm
-------------------------------------`;

    await Clipboard.setStringAsync(reportText);
    showToast();
  };

  const showToast = () => {
    // Animate toast in
    Animated.parallel([
      Animated.timing(toastY, {
        toValue: 0,
        duration: 350,
        useNativeDriver: true,
      }),
      Animated.timing(toastOpacity, {
        toValue: 1,
        duration: 250,
        useNativeDriver: true,
      }),
    ]).start();

    // Animate toast out after 2.5 seconds
    setTimeout(() => {
      Animated.parallel([
        Animated.timing(toastY, {
          toValue: 100,
          duration: 350,
          useNativeDriver: true,
        }),
        Animated.timing(toastOpacity, {
          toValue: 0,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();
    }, 2500);
  };

  const toggleAdvanced = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setShowAdvanced(!showAdvanced);
  };

  const toggleAccordion = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setShowAccordion(!showAccordion);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          
          {/* Header */}
          <View style={styles.header}>
            <Image source={require('../assets/icon.png')} style={styles.headerLogo} />
            <View style={styles.headerTextContainer}>
              <Text style={styles.headerTitle}>Case Depth Calculator</Text>
              <Text style={styles.headerSubtitle}>Offline Linear Interpolation for ECD</Text>
            </View>
          </View>

          {/* Warning Container */}
          {warning ? (
            <View style={styles.warningCard}>
              <Text style={styles.warningText}>{warning}</Text>
            </View>
          ) : null}

          {/* Card 2: Results Display (Only calculated value) */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Calculated Effective Case Depth</Text>
            </View>

            {/* Main Result Display */}
            <View style={styles.resultWidget}>
              <Text style={styles.resultBadge}>Effective Case Depth (ECD)</Text>
              <Text style={styles.resultValue}>{ecd}</Text>
              <Text style={styles.resultUnit}>mm</Text>
            </View>
          </View>

          {/* Card 1: Input Parameters */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Input Parameters</Text>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Higher Value Distance (C2)</Text>
              <View style={styles.inputContainer}>
                <TextInput
                  style={styles.innerInput}
                  value={base}
                  onChangeText={setBase}
                  placeholder="e.g. 0.7"
                  keyboardType="decimal-pad"
                  inputMode="decimal"
                  placeholderTextColor="#94a3b8"
                />
                <Text style={styles.inputUnit}>mm</Text>
              </View>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Higher Value (D2)</Text>
              <View style={styles.inputContainer}>
                <TextInput
                  style={styles.innerInput}
                  value={higher}
                  onChangeText={setHigher}
                  placeholder="e.g. 522"
                  keyboardType="decimal-pad"
                  inputMode="decimal"
                  placeholderTextColor="#94a3b8"
                />
                <Text style={styles.inputUnit}>HV</Text>
              </View>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Cut Off (D3)</Text>
              <View style={styles.inputContainer}>
                <TextInput
                  style={styles.innerInput}
                  value={cutOff}
                  onChangeText={setCutOff}
                  placeholder="e.g. 513"
                  keyboardType="decimal-pad"
                  inputMode="decimal"
                  placeholderTextColor="#94a3b8"
                />
                <Text style={styles.inputUnit}>HV</Text>
              </View>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Lower Value (D4)</Text>
              <View style={styles.inputContainer}>
                <TextInput
                  style={styles.innerInput}
                  value={lower}
                  onChangeText={setLower}
                  placeholder="e.g. 500"
                  keyboardType="decimal-pad"
                  inputMode="decimal"
                  placeholderTextColor="#94a3b8"
                />
                <Text style={styles.inputUnit}>HV</Text>
              </View>
            </View>

            {/* Advanced Toggle */}
            <TouchableOpacity onPress={toggleAdvanced} style={styles.advancedToggle} activeOpacity={0.7}>
              <Text style={styles.advancedToggleText}>
                {showAdvanced ? '▾' : '▸'} Advanced Settings (Interval)
              </Text>
            </TouchableOpacity>

            {/* Advanced Settings Drawer */}
            {showAdvanced && (
              <View style={styles.advancedPanel}>
                <View style={styles.formGroup}>
                  <Text style={styles.label}>Step Interval (B multiplier)</Text>
                  <View style={styles.inputContainer}>
                    <TextInput
                      style={styles.innerInput}
                      value={interval}
                      onChangeText={setInterval}
                      keyboardType="decimal-pad"
                      inputMode="decimal"
                    />
                    <Text style={styles.inputUnit}>mm</Text>
                  </View>
                </View>
              </View>
            )}

            {/* Action Buttons */}
            <View style={styles.btnGroup}>
              <TouchableOpacity onPress={handleReset} style={[styles.btn, styles.btnSecondary]} activeOpacity={0.7}>
                <Text style={styles.btnSecondaryText}>Reset</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleCopyReport} style={[styles.btn, styles.btnPrimary]} activeOpacity={0.7}>
                <Text style={styles.btnPrimaryText}>Copy Report</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Card 3: Calculation Breakdown */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Calculation Steps</Text>
            </View>

            {/* Step-by-Step Items */}
            <View style={styles.stepsContainer}>
              <View style={styles.stepRow}>
                <View>
                  <Text style={styles.stepName}>Step A (HV)</Text>
                  <Text style={styles.stepFormula}>Higher Value - Lower Value</Text>
                </View>
                <Text style={styles.stepValue}>{stepA === '---' ? '---' : `${stepA} HV`}</Text>
              </View>

              <View style={styles.stepRow}>
                <View>
                  <Text style={styles.stepName}>Step B (HV/mm)</Text>
                  <Text style={styles.stepFormula}>Step A / Step Interval</Text>
                </View>
                <Text style={styles.stepValue}>{stepB === '---' ? '---' : `${stepB} HV/mm`}</Text>
              </View>

              <View style={styles.stepRow}>
                <View>
                  <Text style={styles.stepName}>Step C (HV)</Text>
                  <Text style={styles.stepFormula}>Higher Value - Cut Off</Text>
                </View>
                <Text style={styles.stepValue}>{stepC === '---' ? '---' : `${stepC} HV`}</Text>
              </View>

              <View style={styles.stepRow}>
                <View>
                  <Text style={styles.stepName}>Calculation (mm)</Text>
                  <Text style={styles.stepFormula}>Step C / Step B</Text>
                </View>
                <Text style={styles.stepValue}>{calculation === '---' ? '---' : `${calculation} mm`}</Text>
              </View>
            </View>

            {/* Explanations Accordion */}
            <View style={styles.accordion}>
              <TouchableOpacity onPress={toggleAccordion} style={styles.accordionHeader} activeOpacity={0.7}>
                <Text style={styles.accordionHeaderTitle}>How is this calculated?</Text>
                <Text style={styles.accordionHeaderChevron}>{showAccordion ? '▾' : '▸'}</Text>
              </TouchableOpacity>

              {showAccordion && (
                <View style={styles.accordionContent}>
                  <Text style={styles.accordionP}>
                    This tool computes the Effective Case Depth (ECD) using linear interpolation between the Higher Value and Lower Value over the Step Interval (default 0.1 mm):
                  </Text>
                  <View style={styles.accordionFormulaBlock}>
                    <Text style={styles.accordionCode}>A = Higher - Lower [HV]</Text>
                    <Text style={styles.accordionCode}>B = A / Step Interval [HV/mm]</Text>
                    <Text style={styles.accordionCode}>C = Higher - Cut Off [HV]</Text>
                    <Text style={styles.accordionCode}>Calculation = C / B [mm]</Text>
                    <Text style={styles.accordionCode}>ECD = Higher Value Distance + Calculation [mm]</Text>
                  </View>
                </View>
              )}
            </View>
          </View>

        </ScrollView>
      </KeyboardAvoidingView>

      {/* Toast Alert popup */}
      <Animated.View style={[styles.toast, { transform: [{ translateY: toastY }], opacity: toastOpacity }]}>
        <Text style={styles.toastText}>✓ Report copied to clipboard!</Text>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f1f5f9',
    paddingTop: Platform.OS === 'android' ? RNStatusBar.currentHeight : 0,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    marginTop: 10,
    backgroundColor: '#ffffff',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#e2e8f0',
  },
  headerLogo: {
    width: 48,
    height: 48,
    borderRadius: 8,
    marginRight: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  headerTextContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0f172a',
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#475569',
    marginTop: 2,
  },
  warningCard: {
    backgroundColor: '#fff1f2',
    borderWidth: 1,
    borderColor: 'rgba(225, 29, 72, 0.2)',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  warningText: {
    color: '#e11d48',
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
  card: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  cardHeader: {
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    paddingBottom: 10,
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0f172a',
  },
  formGroup: {
    marginBottom: 14,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#475569',
    marginBottom: 6,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderWidth: 1.5,
    borderColor: '#e2e8f0',
    borderRadius: 8,
    paddingRight: 16,
  },
  inputUnit: {
    fontSize: 14,
    fontWeight: '700',
    color: '#64748b',
  },
  innerInput: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 16,
    fontWeight: '500',
    color: '#0f172a',
  },
  advancedToggle: {
    paddingVertical: 6,
    alignSelf: 'flex-start',
    marginBottom: 10,
  },
  advancedToggleText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#2563eb',
  },
  advancedPanel: {
    backgroundColor: '#f8fafc',
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#e2e8f0',
    borderRadius: 8,
    padding: 14,
    marginBottom: 14,
  },
  btnGroup: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  btn: {
    flex: 1,
    height: 48,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  btnPrimary: {
    backgroundColor: '#2563eb',
  },
  btnPrimaryText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
  },
  btnSecondary: {
    backgroundColor: '#e2e8f0',
  },
  btnSecondaryText: {
    color: '#475569',
    fontSize: 14,
    fontWeight: '700',
  },
  resultWidget: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 10,
    padding: 20,
    marginBottom: 16,
  },
  resultBadge: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0d9488',
    backgroundColor: '#f0fdfa',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 9999,
    overflow: 'hidden',
    letterSpacing: 0.5,
    marginBottom: 10,
  },
  resultValue: {
    fontSize: 40,
    fontWeight: '900',
    color: '#2563eb',
  },
  resultUnit: {
    fontSize: 13,
    fontWeight: '600',
    color: '#475569',
    marginTop: 2,
  },
  stepsContainer: {
    gap: 10,
    marginBottom: 8,
  },
  stepRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  stepName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0f172a',
  },
  stepFormula: {
    fontSize: 10,
    color: '#94a3b8',
    marginTop: 2,
  },
  stepValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0f172a',
  },
  accordion: {
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 8,
    marginTop: 8,
  },
  accordionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  accordionHeaderTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0f172a',
  },
  accordionHeaderChevron: {
    fontSize: 16,
    fontWeight: '600',
    color: '#94a3b8',
  },
  accordionContent: {
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    padding: 16,
    backgroundColor: '#fafafa',
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
  },
  accordionP: {
    fontSize: 13,
    color: '#475569',
    lineHeight: 18,
    marginBottom: 10,
  },
  accordionFormulaBlock: {
    gap: 4,
  },
  accordionCode: {
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    fontSize: 12,
    color: '#475569',
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    borderLeftWidth: 3,
    borderLeftColor: '#2563eb',
  },
  toast: {
    position: 'absolute',
    bottom: 30,
    left: 20,
    right: 20,
    backgroundColor: '#0f172a',
    borderRadius: 24,
    paddingVertical: 12,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
  },
  toastText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
});
