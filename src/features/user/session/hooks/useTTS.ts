import { useRef, useEffect, useCallback } from 'react';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';
import { useSession } from '@/context/SessionContext';
import { useUserDataStore } from '@/features/user/store/userDataStore';

/**
 * Convert mathematical expressions to spoken form
 * Handles ALL LaTeX: math, chemistry, physics, equations
 * FIXED: Proper superscript/subscript handling
 */
const convertMathToSpeech = (text: string): string => {
  if (!text || text.trim().length === 0) return '';

  let result = text;

  // ⭐ STEP 0: Handle minus signs in MATH context only
  // Unicode minus (−), en-dash (–), em-dash (—) are always math minus
  result = result.replace(/[−–—]/g, ' minus ');
  result = result.replace(/⁻/g, ' minus '); // Superscript minus
  result = result.replace(/₋/g, ' minus '); // Subscript minus

  // Hyphen between numbers = minus (e.g., "5-3" → "5 minus 3")
  result = result.replace(/(\d)\s*-\s*(\d)/g, '$1 minus $2');

  // Hyphen between letters = just remove it (e.g., "open-source" → "open source")
  result = result.replace(/([a-zA-Z])-([a-zA-Z])/g, '$1 $2');

  // ⭐ STEP 1: Handle ALL \text{} wrappers first
  result = result.replace(/\\text\{([^}]+)\}/g, '$1');
  result = result.replace(/\\mathrm\{([^}]+)\}/g, '$1');
  result = result.replace(/\\mathit\{([^}]+)\}/g, '$1');
  result = result.replace(/\\mathbf\{([^}]+)\}/g, '$1');
  result = result.replace(/\\mathbb\{([^}]+)\}/g, '$1');
  result = result.replace(/\\mathcal\{([^}]+)\}/g, '$1');

  // ⭐ STEP 2: Complex fractions
  result = result.replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '$1 over $2');

  // ⭐ STEP 3: Roots
  result = result.replace(/\\sqrt\[(\d+)\]\{([^}]+)\}/g, '$1th root of $2');
  result = result.replace(/\\sqrt\{([^}]+)\}/g, 'square root of $1');

  // ⭐ STEP 4: Trigonometric functions
  result = result.replace(/\\sin\s*/g, 'sine of ');
  result = result.replace(/\\cos\s*/g, 'cosine of ');
  result = result.replace(/\\tan\s*/g, 'tangent of ');
  result = result.replace(/\\cot\s*/g, 'cotangent of ');
  result = result.replace(/\\sec\s*/g, 'secant of ');
  result = result.replace(/\\csc\s*/g, 'cosecant of ');
  result = result.replace(/\\arcsin\s*/g, 'arc sine of ');
  result = result.replace(/\\arccos\s*/g, 'arc cosine of ');
  result = result.replace(/\\arctan\s*/g, 'arc tangent of ');
  result = result.replace(/\\sinh\s*/g, 'hyperbolic sine of ');
  result = result.replace(/\\cosh\s*/g, 'hyperbolic cosine of ');
  result = result.replace(/\\tanh\s*/g, 'hyperbolic tangent of ');
  result = result.replace(/\\log\s*/g, 'log of ');
  result = result.replace(/\\ln\s*/g, 'natural log of ');
  result = result.replace(/\\exp\s*/g, 'exponential of ');

  // ⭐ STEP 5: Calculus operators
  result = result.replace(/\\lim_{([^}]+)}/g, 'limit as $1 ');
  result = result.replace(/\\lim\s*/g, 'limit ');
  result = result.replace(/\\int_{([^}]+)}\^{([^}]+)}/g, 'integral from $1 to $2 of ');
  result = result.replace(/\\int\s*/g, 'integral of ');
  result = result.replace(/\\sum_{([^}]+)}\^{([^}]+)}/g, 'sum from $1 to $2 of ');
  result = result.replace(/\\sum\s*/g, 'sum of ');
  result = result.replace(/\\prod_{([^}]+)}\^{([^}]+)}/g, 'product from $1 to $2 of ');
  result = result.replace(/\\prod\s*/g, 'product of ');
  result = result.replace(/\\partial\s*/g, 'partial ');
  result = result.replace(/\\nabla\s*/g, 'del ');

  // ⭐ STEP 6: Greek letters
  result = result.replace(/\\alpha\s*/g, 'alpha ');
  result = result.replace(/\\beta\s*/g, 'beta ');
  result = result.replace(/\\gamma\s*/g, 'gamma ');
  result = result.replace(/\\delta\s*/g, 'delta ');
  result = result.replace(/\\epsilon\s*/g, 'epsilon ');
  result = result.replace(/\\varepsilon\s*/g, 'epsilon ');
  result = result.replace(/\\zeta\s*/g, 'zeta ');
  result = result.replace(/\\eta\s*/g, 'eta ');
  result = result.replace(/\\theta\s*/g, 'theta ');
  result = result.replace(/\\vartheta\s*/g, 'theta ');
  result = result.replace(/\\iota\s*/g, 'iota ');
  result = result.replace(/\\kappa\s*/g, 'kappa ');
  result = result.replace(/\\lambda\s*/g, 'lambda ');
  result = result.replace(/\\mu\s*/g, 'mu ');
  result = result.replace(/\\nu\s*/g, 'nu ');
  result = result.replace(/\\xi\s*/g, 'xi ');
  result = result.replace(/\\pi\s*/g, 'pi ');
  result = result.replace(/\\rho\s*/g, 'rho ');
  result = result.replace(/\\sigma\s*/g, 'sigma ');
  result = result.replace(/\\tau\s*/g, 'tau ');
  result = result.replace(/\\upsilon\s*/g, 'upsilon ');
  result = result.replace(/\\phi\s*/g, 'phi ');
  result = result.replace(/\\varphi\s*/g, 'phi ');
  result = result.replace(/\\chi\s*/g, 'chi ');
  result = result.replace(/\\psi\s*/g, 'psi ');
  result = result.replace(/\\omega\s*/g, 'omega ');
  result = result.replace(/\\Gamma\s*/g, 'Gamma ');
  result = result.replace(/\\Delta\s*/g, 'Delta ');
  result = result.replace(/\\Theta\s*/g, 'Theta ');
  result = result.replace(/\\Lambda\s*/g, 'Lambda ');
  result = result.replace(/\\Xi\s*/g, 'Xi ');
  result = result.replace(/\\Pi\s*/g, 'Pi ');
  result = result.replace(/\\Sigma\s*/g, 'Sigma ');
  result = result.replace(/\\Phi\s*/g, 'Phi ');
  result = result.replace(/\\Psi\s*/g, 'Psi ');
  result = result.replace(/\\Omega\s*/g, 'Omega ');

  // ⭐ STEP 7: Operators and symbols
  result = result.replace(/\\pm\s*/g, ' plus or minus ');
  result = result.replace(/\\mp\s*/g, ' minus or plus ');
  result = result.replace(/\\times\s*/g, ' times ');
  result = result.replace(/\\div\s*/g, ' divided by ');
  result = result.replace(/\\cdot\s*/g, ' times ');
  result = result.replace(/\\ast\s*/g, ' asterisk ');
  result = result.replace(/\\star\s*/g, ' star ');
  result = result.replace(/\\circ\s*/g, ' circle ');
  result = result.replace(/\\bullet\s*/g, ' bullet ');

  // ⭐ STEP 8: Comparison operators
  result = result.replace(/\\leq\s*/g, ' less than or equal to ');
  result = result.replace(/\\geq\s*/g, ' greater than or equal to ');
  result = result.replace(/\\neq\s*/g, ' not equal to ');
  result = result.replace(/\\approx\s*/g, ' approximately equal to ');
  result = result.replace(/\\equiv\s*/g, ' equivalent to ');
  result = result.replace(/\\cong\s*/g, ' congruent to ');
  result = result.replace(/\\sim\s*/g, ' similar to ');
  result = result.replace(/\\propto\s*/g, ' proportional to ');
  result = result.replace(/\\ll\s*/g, ' much less than ');
  result = result.replace(/\\gg\s*/g, ' much greater than ');

  // ⭐ STEP 9: Special constants
  result = result.replace(/\\infty\s*/g, ' infinity ');
  result = result.replace(/\\emptyset\s*/g, ' empty set ');
  result = result.replace(/\\varnothing\s*/g, ' empty set ');

  // ⭐ STEP 10: Set theory and logic
  result = result.replace(/\\in\s*/g, ' in ');
  result = result.replace(/\\notin\s*/g, ' not in ');
  result = result.replace(/\\subset\s*/g, ' subset of ');
  result = result.replace(/\\subseteq\s*/g, ' subset or equal to ');
  result = result.replace(/\\supset\s*/g, ' superset of ');
  result = result.replace(/\\supseteq\s*/g, ' superset or equal to ');
  result = result.replace(/\\cup\s*/g, ' union ');
  result = result.replace(/\\cap\s*/g, ' intersection ');
  result = result.replace(/\\setminus\s*/g, ' set minus ');
  result = result.replace(/\\forall\s*/g, ' for all ');
  result = result.replace(/\\exists\s*/g, ' there exists ');
  result = result.replace(/\\nexists\s*/g, ' there does not exist ');
  result = result.replace(/\\implies\s*/g, ' implies ');
  result = result.replace(/\\iff\s*/g, ' if and only if ');
  result = result.replace(/\\neg\s*/g, ' not ');
  result = result.replace(/\\land\s*/g, ' and ');
  result = result.replace(/\\lor\s*/g, ' or ');

  // ⭐ STEP 11: Arrows
  result = result.replace(/\\rightarrow\s*/g, ' right arrow ');
  result = result.replace(/\\leftarrow\s*/g, ' left arrow ');
  result = result.replace(/\\leftrightarrow\s*/g, ' left right arrow ');
  result = result.replace(/\\Rightarrow\s*/g, ' implies ');
  result = result.replace(/\\Leftarrow\s*/g, ' is implied by ');
  result = result.replace(/\\Leftrightarrow\s*/g, ' if and only if ');
  result = result.replace(/\\to\s*/g, ' to ');

  // ⭐ STEP 12: Handle chemical formulas with subscripts
  // Pattern: Letter(s) followed by subscript number - e.g., H₂, O₂, SO₄
  // Convert to: H 2, O 2, S O 4
  result = result.replace(/([A-Z][a-z]?)([₀₁₂₃₄₅₆₇₈₉]+)/g, (match, element, subscript) => {
    const subscriptMap: { [key: string]: string } = {
      '₀': '0',
      '₁': '1',
      '₂': '2',
      '₃': '3',
      '₄': '4',
      '₅': '5',
      '₆': '6',
      '₇': '7',
      '₈': '8',
      '₉': '9',
    };
    let num = '';
    for (const char of subscript) {
      num += subscriptMap[char] || char;
    }
    return element + ' ' + num + ' ';
  });

  // ⭐ STEP 12b: Handle superscripts for powers (e.g., x², m³)
  result = result.replace(/([a-zA-Z0-9])([²³])/g, (match, base, sup) => {
    if (sup === '²') return base + ' squared ';
    if (sup === '³') return base + ' cubed ';
    return match;
  });

  // ⭐ STEP 12c: Handle other superscripts
  result = result.replace(/([a-zA-Z0-9])([⁰¹⁴⁵⁶⁷⁸⁹⁺⁻ⁿⁱˣ]+)/g, (match, base, superscript) => {
    const superscriptMap: { [key: string]: string } = {
      '⁰': '0',
      '¹': '1',
      '⁴': '4',
      '⁵': '5',
      '⁶': '6',
      '⁷': '7',
      '⁸': '8',
      '⁹': '9',
      '⁺': '+',
      '⁻': '-',
      ⁿ: 'n',
      ⁱ: 'i',
      ˣ: 'x',
    };
    let exp = '';
    for (const char of superscript) {
      exp += superscriptMap[char] || char;
    }
    return base + ' to the power of ' + exp + ' ';
  });

  // ⭐ STEP 13: Handle remaining subscripts (not part of chemical formula)
  result = result.replace(/([a-zA-Z])([₀₁₂₃₄₅₆₇₈₉ₙᵢₓ]+)/g, (match, base, subscript) => {
    const subscriptMap: { [key: string]: string } = {
      '₀': '0',
      '₁': '1',
      '₂': '2',
      '₃': '3',
      '₄': '4',
      '₅': '5',
      '₆': '6',
      '₇': '7',
      '₈': '8',
      '₉': '9',
      ₙ: 'n',
      ᵢ: 'i',
      ₓ: 'x',
    };
    let sub = '';
    for (const char of subscript) {
      sub += subscriptMap[char] || char;
    }
    return base + ' sub ' + sub + ' ';
  });

  // ⭐ STEP 13b: Handle middle dot (·) for hydrates like ·12H₂O
  result = result.replace(/·/g, ' dot ');

  // ⭐ STEP 14: Caret superscripts
  result = result.replace(
    /\^(\{([^}]+)\}|\(([^)]+)\)|(\d+|[a-zA-Z]))/g,
    (match, full, braces, parens, simple) => {
      const exponent = braces || parens || simple;
      if (exponent === '2') return ' squared';
      if (exponent === '3') return ' cubed';
      if (exponent === '-1') return ' to the power of negative 1';
      if (exponent === '0') return ' to the power of zero';
      return ` to the power of ${exponent}`;
    }
  );

  // ⭐ STEP 15: Underscore subscripts
  result = result.replace(/_(\{([^}]+)\}|(\d+|[a-zA-Z]))/g, (match, full, braces, simple) => {
    const subscript = braces || simple;
    return ` sub ${subscript}`;
  });

  // ⭐ STEP 16: Unicode math symbols (·/dot already handled in step 13b)
  result = result.replace(/×/g, ' times ');
  result = result.replace(/÷/g, ' divided by ');
  result = result.replace(/≤/g, ' less than or equal to ');
  result = result.replace(/≥/g, ' greater than or equal to ');
  result = result.replace(/≠/g, ' not equal to ');
  result = result.replace(/≈/g, ' approximately equal to ');
  result = result.replace(/±/g, ' plus or minus ');
  result = result.replace(/∓/g, ' minus or plus ');
  result = result.replace(/∞/g, ' infinity ');
  result = result.replace(/π/g, ' pi ');
  result = result.replace(/θ/g, ' theta ');
  result = result.replace(/α/g, ' alpha ');
  result = result.replace(/β/g, ' beta ');
  result = result.replace(/γ/g, ' gamma ');
  result = result.replace(/δ/g, ' delta ');
  result = result.replace(/Δ/g, ' Delta ');
  result = result.replace(/λ/g, ' lambda ');
  result = result.replace(/μ/g, ' mu ');
  result = result.replace(/ν/g, ' nu ');
  result = result.replace(/ω/g, ' omega ');
  result = result.replace(/Ω/g, ' Omega ');
  result = result.replace(/ε/g, ' epsilon ');
  result = result.replace(/σ/g, ' sigma ');
  result = result.replace(/τ/g, ' tau ');
  result = result.replace(/φ/g, ' phi ');
  result = result.replace(/ψ/g, ' psi ');
  result = result.replace(/ρ/g, ' rho ');
  result = result.replace(/∑/g, ' sum ');
  result = result.replace(/∏/g, ' product ');
  result = result.replace(/∫/g, ' integral ');
  result = result.replace(/√/g, ' square root of ');
  result = result.replace(/∈/g, ' in ');
  result = result.replace(/∉/g, ' not in ');
  result = result.replace(/⊂/g, ' subset of ');
  result = result.replace(/⊃/g, ' superset of ');
  result = result.replace(/∪/g, ' union ');
  result = result.replace(/∩/g, ' intersection ');
  result = result.replace(/∀/g, ' for all ');
  result = result.replace(/∃/g, ' there exists ');
  result = result.replace(/∴/g, ' therefore ');
  result = result.replace(/∵/g, ' because ');
  result = result.replace(/∂/g, ' partial ');
  result = result.replace(/∇/g, ' del ');
  result = result.replace(/⊕/g, ' direct sum ');
  result = result.replace(/⊗/g, ' tensor product ');
  result = result.replace(/∘/g, ' composed with ');

  // ⭐ STEP 16b: Chemistry reaction arrows
  result = result.replace(/→/g, ' yields ');
  result = result.replace(/⟶/g, ' yields ');
  result = result.replace(/←/g, ' from ');
  result = result.replace(/⟵/g, ' from ');
  result = result.replace(/⇌/g, ' reversible ');
  result = result.replace(/⇋/g, ' reversible ');
  result = result.replace(/↑/g, ' gas ');
  result = result.replace(/↓/g, ' precipitate ');

  // ⭐ STEP 16c: Physics symbols
  result = result.replace(/ℏ/g, ' h bar ');
  result = result.replace(/℃/g, ' degrees Celsius ');
  result = result.replace(/℉/g, ' degrees Fahrenheit ');
  result = result.replace(/°/g, ' degrees ');

  // ⭐ STEP 17: Simple fractions
  result = result.replace(/(\d+)\s*\/\s*(\d+)/g, '$1 over $2');

  // ⭐ STEP 18: Multiplication
  result = result.replace(/(\d)\s*\*\s*(\d)/g, '$1 times $2');

  // ⭐ STEP 19: Brackets
  result = result.replace(/\\left\(/g, ' ');
  result = result.replace(/\\right\)/g, ' ');
  result = result.replace(/\\left\[/g, ' ');
  result = result.replace(/\\right\]/g, ' ');
  result = result.replace(/\\left\{/g, ' ');
  result = result.replace(/\\right\}/g, ' ');
  result = result.replace(/\\left\|/g, ' ');
  result = result.replace(/\\right\|/g, ' ');

  // ⭐ STEP 20: Remove all remaining backslash commands
  for (let i = 0; i < 3; i++) {
    result = result.replace(/\\[a-zA-Z]+\{[^}]*\}/g, ' ');
    result = result.replace(/\\[a-zA-Z]+/g, ' ');
  }
  result = result.replace(/\\/g, '');

  // ⭐ STEP 21: Clean up braces
  result = result.replace(/\{([^}]*)\}/g, '$1');
  result = result.replace(/[{}]/g, '');

  // ⭐ STEP 22: Remove stray special characters
  result = result.replace(/[|[\]]/g, ' ');

  // ⭐ STEP 23: Final cleanup
  result = result.replace(/\s{2,}/g, ' ');
  result = result.trim();

  return result;
};

/**
 * Clean text for TTS by removing markdown formatting
 */
const cleanTextForTTS = (text: string): string => {
  if (!text || text.trim().length === 0) return '';

  let cleaned = text;

  // Remove code blocks
  cleaned = cleaned.replace(/``````/g, ' ');
  cleaned = cleaned.replace(/`([^`]+)`/g, '$1');

  // Remove markdown formatting
  cleaned = cleaned.replace(/\*\*([^*]+)\*\*/g, '$1');
  cleaned = cleaned.replace(/__([^_]+)__/g, '$1');
  cleaned = cleaned.replace(/\*([^*]+)\*/g, '$1');
  cleaned = cleaned.replace(/~~([^~]+)~~/g, '$1');
  cleaned = cleaned.replace(/^#{1,6}\s+/gm, '');
  cleaned = cleaned.replace(/^\s*[-*+]\s+/gm, '');
  cleaned = cleaned.replace(/^\s*\d+\.\s+/gm, '');
  cleaned = cleaned.replace(/^\s*>\s+/gm, '');
  cleaned = cleaned.replace(/^[-*_]{3,}\s*$/gm, '');

  // Remove links and images
  cleaned = cleaned.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
  cleaned = cleaned.replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1');

  // Remove LaTeX delimiters
  cleaned = cleaned.replace(/\\\[/g, ' ');
  cleaned = cleaned.replace(/\\\]/g, ' ');
  cleaned = cleaned.replace(/\\\(/g, ' ');
  cleaned = cleaned.replace(/\\\)/g, ' ');
  cleaned = cleaned.replace(/\$\$/g, ' ');
  cleaned = cleaned.replace(/\$/g, ' ');

  // Convert math to speech
  cleaned = convertMathToSpeech(cleaned);

  // Remove HTML
  cleaned = cleaned.replace(/<[^>]+>/g, '');

  // Clean up spacing
  cleaned = cleaned.replace(/\n{2,}/g, '. ');
  cleaned = cleaned.replace(/\n/g, ' ');
  cleaned = cleaned.replace(/\s{2,}/g, ' ');
  cleaned = cleaned.trim();

  return cleaned;
};

/**
 * Split text into chunks for TTS
 * On Android, splits into very small chunks (3-4 words) to avoid TTS timeout bug
 */
const splitTextIntoChunks = (
  text: string,
  maxChunkLength: number = 150,
  isAndroidDevice: boolean = false
): string[] => {
  if (!text || text.trim().length === 0) {
    return [];
  }

  // Android: split into small groups of 3-4 words to avoid TTS stopping
  if (isAndroidDevice) {
    const words = text.split(/\s+/).filter((w) => w.length > 0);
    const chunks: string[] = [];
    const wordsPerChunk = 4; // 4 words per chunk for Android

    for (let i = 0; i < words.length; i += wordsPerChunk) {
      const chunk = words.slice(i, i + wordsPerChunk).join(' ');
      if (chunk.trim()) {
        chunks.push(chunk.trim());
      }
    }

    console.log('TTS Chunks (Android word-based):', chunks.length, chunks);
    return chunks.length > 0 ? chunks : [text];
  }

  // Desktop/iOS: use sentence-based chunking
  if (text.length <= maxChunkLength) {
    return [text];
  }

  const chunks: string[] = [];

  // Split by sentence-ending punctuation, but keep the punctuation
  const matchedSentences = text.match(/[^.!?]+[.!?]+[\s]*/g);
  const sentences: string[] = matchedSentences ? [...matchedSentences] : [];

  // Check for remaining text after last punctuation (incomplete sentence)
  const matchedLength = sentences.join('').length;
  const remainingText = text.substring(matchedLength).trim();
  if (remainingText) {
    sentences.push(remainingText);
  }

  // If no sentences found, use the whole text
  if (sentences.length === 0) {
    sentences.push(text);
  }

  let currentChunk = '';

  for (const sentence of sentences) {
    if ((currentChunk + sentence).length > maxChunkLength && currentChunk.length > 0) {
      chunks.push(currentChunk.trim());
      currentChunk = sentence;
    } else {
      currentChunk += sentence;
    }
  }

  if (currentChunk.trim()) {
    chunks.push(currentChunk.trim());
  }

  // Fallback: if chunks are too long, split by comma
  const finalChunks: string[] = [];
  for (const chunk of chunks) {
    if (chunk.length > maxChunkLength * 2) {
      // Split long chunks by comma
      const parts = chunk.split(/,\s*/);
      let subChunk = '';
      for (const part of parts) {
        if ((subChunk + part).length > maxChunkLength && subChunk.length > 0) {
          finalChunks.push(subChunk.trim());
          subChunk = part;
        } else {
          subChunk += (subChunk.length > 0 ? ', ' : '') + part;
        }
      }
      if (subChunk.trim()) {
        finalChunks.push(subChunk.trim());
      }
    } else {
      finalChunks.push(chunk);
    }
  }

  console.log('TTS Chunks created:', finalChunks.length, finalChunks);
  return finalChunks.length > 0 ? finalChunks : [text];
};

export const useTTS = () => {
  const t = useTranslations();
  const { playingMessageId, setPlayingMessage } = useSession();
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const voicesLoadedRef = useRef(false);
  const chunksRef = useRef<string[]>([]);
  const currentChunkIndexRef = useRef<number>(0);
  const isSpeakingRef = useRef<boolean>(false);
  const currentMessageIdRef = useRef<string | null>(null);
  const resumeIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const watchdogIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastSpeakingTimeRef = useRef<number>(0);
  const speakChunkRef = useRef<((messageId: string) => void) | null>(null);

  const { userData } = useUserDataStore();
  const settings = userData?.settings;

  const clearResumeInterval = useCallback(() => {
    if (resumeIntervalRef.current) {
      clearInterval(resumeIntervalRef.current);
      resumeIntervalRef.current = null;
    }
    if (watchdogIntervalRef.current) {
      clearInterval(watchdogIntervalRef.current);
      watchdogIntervalRef.current = null;
    }
  }, []);

  // Detect if running on Android
  const isAndroid = useCallback(() => {
    if (typeof navigator === 'undefined') return false;
    return /android/i.test(navigator.userAgent);
  }, []);

  const startResumeInterval = useCallback(() => {
    clearResumeInterval();

    if (isAndroid()) {
      // Android: Don't use pause/resume - it breaks speech
      // Only use watchdog to detect stopped speech and force next chunk
      let lastChunkIndex = -1;
      let stuckCount = 0;

      watchdogIntervalRef.current = setInterval(() => {
        if (isSpeakingRef.current && window.speechSynthesis && currentMessageIdRef.current) {
          const currentChunk = currentChunkIndexRef.current;

          // If we're stuck on the same chunk for too long
          if (currentChunk === lastChunkIndex) {
            stuckCount++;
            console.log('Watchdog: stuck on chunk', currentChunk, 'count:', stuckCount);

            // After 3 checks (1.5 seconds) on same chunk, force next
            if (stuckCount >= 3) {
              const nextChunk = currentChunkIndexRef.current + 1;
              const totalChunks = chunksRef.current.length;
              console.warn('TTS watchdog: Forcing chunk', nextChunk, 'of', totalChunks);

              stuckCount = 0;
              window.speechSynthesis.cancel();

              if (nextChunk < totalChunks) {
                currentChunkIndexRef.current = nextChunk;
                lastChunkIndex = nextChunk;

                setTimeout(() => {
                  if (speakChunkRef.current && currentMessageIdRef.current) {
                    console.log('Watchdog: Starting chunk', nextChunk);
                    speakChunkRef.current(currentMessageIdRef.current);
                  }
                }, 200);
              } else {
                console.log('Watchdog: All chunks completed');
                isSpeakingRef.current = false;
                currentMessageIdRef.current = null;
                setPlayingMessage(null);
              }
            }
          } else {
            // Chunk changed, reset counter
            lastChunkIndex = currentChunk;
            stuckCount = 0;
          }
        }
      }, 500);
    } else {
      // Desktop/iOS: use pause/resume every 3 seconds to prevent timeout
      resumeIntervalRef.current = setInterval(() => {
        if (isSpeakingRef.current && window.speechSynthesis) {
          try {
            if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
              window.speechSynthesis.pause();
              window.speechSynthesis.resume();
            }
          } catch (error) {
            console.warn('Resume interval error:', error);
          }
        }
      }, 3000);
    }
  }, [clearResumeInterval, isAndroid, setPlayingMessage]);

  const cleanup = useCallback(() => {
    clearResumeInterval();
    try {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    } catch (error) {
      console.warn('Cleanup error:', error);
    }
    isSpeakingRef.current = false;
    chunksRef.current = [];
    currentChunkIndexRef.current = 0;
    currentMessageIdRef.current = null;
    utteranceRef.current = null;
    setPlayingMessage(null);
  }, [setPlayingMessage, clearResumeInterval]);

  useEffect(() => {
    if ('speechSynthesis' in window) {
      const loadVoices = () => {
        try {
          const voices = window.speechSynthesis.getVoices();
          if (voices.length > 0) {
            voicesLoadedRef.current = true;
          }
        } catch (error) {
          console.warn('Voice loading error:', error);
        }
      };
      loadVoices();
      window.speechSynthesis.addEventListener('voiceschanged', loadVoices);

      return () => {
        window.speechSynthesis.removeEventListener('voiceschanged', loadVoices);
        cleanup();
      };
    }
  }, [cleanup]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        cleanup();
      }
    };

    const handleBeforeUnload = () => {
      cleanup();
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [cleanup]);

  /**
   * Detect primary language from text content
   */
  const detectTextLanguage = useCallback((text: string): string => {
    if (!text) return 'en';

    let hindiCount = 0;
    let chineseCount = 0;
    let latinCount = 0;

    for (const char of text) {
      const code = char.charCodeAt(0);
      // Devanagari (Hindi): U+0900-U+097F
      if (code >= 0x0900 && code <= 0x097f) hindiCount++;
      // CJK (Chinese): U+4E00-U+9FFF
      else if (code >= 0x4e00 && code <= 0x9fff) chineseCount++;
      // Latin letters
      else if ((code >= 0x41 && code <= 0x5a) || (code >= 0x61 && code <= 0x7a)) latinCount++;
    }

    const total = hindiCount + chineseCount + latinCount;
    if (total === 0) return 'en';

    if (hindiCount / total > 0.3) return 'hi';
    if (chineseCount / total > 0.3) return 'zh';
    return 'en';
  }, []);

  const getVoiceForLanguage = useCallback((lang: string): SpeechSynthesisVoice | undefined => {
    try {
      const voices = window.speechSynthesis.getVoices();
      if (voices.length === 0) return undefined;

      // Log available voices for debugging
      console.log('Available voices:', voices.map((v) => `${v.name} (${v.lang})`).join(', '));

      // Helper function to normalize voice names for comparison
      const normalizeVoiceName = (name: string): string => {
        return name
          .toLowerCase()
          .replace(
            /[^a-z0-9\u00C0-\u024F\u1E00-\u1EFF\u0400-\u04FF\u0600-\u06FF\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FFF]/g,
            ''
          )
          .trim();
      };

      // Enhanced gender detection with broader patterns
      const isMaleVoice = (voiceName: string): boolean => {
        const normalized = normalizeVoiceName(voiceName);

        // Comprehensive male patterns across languages
        const malePatterns = [
          // English
          'male',
          'man',
          'masc',
          'masculine',
          // Common male names (English)
          'david',
          'mark',
          'john',
          'paul',
          'michael',
          'adam',
          'daniel',
          'george',
          'steve',
          'brian',
          'kevin',
          'eric',
          'james',
          'thomas',
          'robert',
          'peter',
          'richard',
          'charles',
          'henry',
          'alex',
          'ryan',
          'matthew',
          // Spanish male names
          'miguel',
          'carlos',
          'antonio',
          'jose',
          'juan',
          'luis',
          'francisco',
          'javier',
          'alejandro',
          'pedro',
          'manuel',
          // Hindi/Indian male names
          'hemant',
          'vikram',
          'arun',
          'raj',
          'kumar',
          'amit',
          // Chinese male indicators
          'nan',
          'nanxing',
          'nansheng',
          'nanyin', // male in Chinese
          '男', // Chinese character for male
          // Other language male indicators
          'homme', // French
          'uomo', // Italian
          'hombre', // Spanish
          'mann', // German
          'mężczyzna', // Polish
          'мужчина', // Russian
          'पुरुष', // Hindi male
          'पु', // Hindi male prefix
        ];

        return malePatterns.some((pattern) => normalized.includes(pattern));
      };

      const isFemaleVoice = (voiceName: string): string[] => {
        const normalized = normalizeVoiceName(voiceName);

        // Comprehensive female patterns
        const femalePatterns = [
          // English
          'female',
          'woman',
          'fem',
          'feminine',
          // Common female names (English)
          'zira',
          'eva',
          'susan',
          'kate',
          'lisa',
          'mary',
          'jane',
          'anna',
          'maria',
          'sarah',
          'emily',
          'olivia',
          'sophia',
          'isabella',
          'mia',
          'ava',
          'charlotte',
          // Spanish female names
          'maría',
          'carmen',
          'ana',
          'isabel',
          'laura',
          'luisa',
          'elena',
          'patricia',
          'monica',
          'rosa',
          'teresa',
          // Hindi/Indian female names
          'kalpana',
          'priya',
          'anita',
          'sunita',
          'meera',
          'sita',
          // Chinese female indicators
          'female',
          'nü',
          'nüxing',
          'nüsheng',
          'nüyin', // female in Chinese
          '女', // Chinese character for female
          // Other language female indicators
          'femme', // French
          'donna', // Italian
          'mujer', // Spanish
          'frau', // German
          'kobieta', // Polish
          'женщина', // Russian
          'महिला', // Hindi female
          'स्त्री', // Hindi female
        ];

        // Return matching patterns for debugging
        return femalePatterns.filter((pattern) => normalized.includes(pattern));
      };

      // Browser/OS specific voice prioritization
      const getVoicePriorityForLang = (
        targetLang: string
      ): Array<{
        langMatch: string | ((lang: string) => boolean);
        namePatterns?: string[];
        preferMale?: boolean;
        browserFallbacks?: Array<{
          userAgentPattern?: RegExp;
          namePatterns: string[];
        }>;
      }> => {
        const userAgent = navigator.userAgent.toLowerCase();
        const isChrome = userAgent.includes('chrome');
        // Language-specific voice priorities
        switch (targetLang) {
          case 'en':
            return [
              // First priority: Male voices with explicit male indicators
              {
                langMatch: (lang: string) => lang.startsWith('en'),
                namePatterns: ['male', 'man', 'david', 'mark', 'daniel'],
                preferMale: true,
              },
              // Browser-specific fallbacks
              {
                langMatch: 'en-GB',
                namePatterns: isChrome
                  ? ['google uk english male']
                  : ['uk english male', 'english male'],
              },
              {
                langMatch: 'en-US',
                namePatterns: isChrome ? ['google us english'] : ['us english', 'english'],
              },
              // General English voices
              {
                langMatch: (lang: string) => lang.startsWith('en'),
                namePatterns: ['english'],
              },
            ];

          case 'zh':
            return [
              // Try for male Chinese voices
              {
                langMatch: (lang: string) => lang.startsWith('zh'),
                namePatterns: ['男', 'nan', 'male'],
                preferMale: true,
              },
              // Chinese variants
              {
                langMatch: 'zh-CN',
                namePatterns: isChrome ? ['google 普通话'] : ['普通话', 'chinese'],
              },
              {
                langMatch: 'zh-TW',
                namePatterns: ['國語', 'taiwan'],
              },
              {
                langMatch: 'zh-HK',
                namePatterns: ['粤語', 'cantonese'],
              },
              // General Chinese
              {
                langMatch: (lang: string) => lang.startsWith('zh'),
                namePatterns: ['chinese', '中文'],
              },
            ];

          case 'hi':
            return [
              // Male Hindi voices
              {
                langMatch: (lang: string) => lang.startsWith('hi'),
                namePatterns: ['hemant', 'male', 'पुरुष'],
                preferMale: true,
              },
              // Hindi voices
              {
                langMatch: 'hi-IN',
                namePatterns: isChrome ? ['google हिन्दी'] : ['हिन्दी', 'hindi'],
              },
              {
                langMatch: (lang: string) => lang.startsWith('hi'),
                namePatterns: ['hindi', 'indian'],
              },
            ];

          case 'es':
            return [
              // Male Spanish voices
              {
                langMatch: (lang: string) => lang.startsWith('es'),
                namePatterns: ['miguel', 'carlos', 'antonio', 'hombre', 'male'],
                preferMale: true,
              },
              // Spanish variants
              {
                langMatch: 'es-ES',
                namePatterns: isChrome ? ['google español'] : ['español', 'spanish'],
              },
              {
                langMatch: 'es-US',
                namePatterns: ['español de estados unidos', 'us spanish'],
              },
              {
                langMatch: 'es-MX',
                namePatterns: ['mexican', 'mexico'],
              },
              // General Spanish
              {
                langMatch: (lang: string) => lang.startsWith('es'),
                namePatterns: ['spanish', 'español'],
              },
            ];

          default:
            // Generic fallback for other languages
            return [
              {
                langMatch: (lang: string) => lang.startsWith(targetLang),
                preferMale: true,
              },
              {
                langMatch: (lang: string) => lang.startsWith(targetLang),
              },
            ];
        }
      };

      // Main voice selection logic
      const voicePriorities = getVoicePriorityForLang(lang);

      for (const priority of voicePriorities) {
        // Filter voices by language
        let candidates = voices.filter((voice) => {
          if (typeof priority.langMatch === 'string') {
            return (
              voice.lang === priority.langMatch ||
              voice.lang.replace('-', '_') === priority.langMatch
            );
          } else if (typeof priority.langMatch === 'function') {
            return priority.langMatch(voice.lang);
          }
          return true;
        });

        if (candidates.length === 0) continue;

        // Filter by name patterns if specified
        if (priority.namePatterns) {
          const patternCandidates = candidates.filter((voice) => {
            const normalizedName = normalizeVoiceName(voice.name);
            return priority.namePatterns!.some((pattern) =>
              normalizedName.includes(pattern.toLowerCase())
            );
          });

          if (patternCandidates.length > 0) {
            candidates = patternCandidates;
          }
        }

        // Sort by gender preference
        if (priority.preferMale) {
          candidates.sort((a, b) => {
            const aIsMale = isMaleVoice(a.name);
            const bIsMale = isMaleVoice(b.name);
            const aFemalePatterns = isFemaleVoice(a.name);
            const bFemalePatterns = isFemaleVoice(b.name);

            // Prioritize male voices
            if (aIsMale && !bIsMale) return -1;
            if (!aIsMale && bIsMale) return 1;

            // Deprioritize clearly female voices
            if (aFemalePatterns.length === 0 && bFemalePatterns.length > 0) return -1;
            if (aFemalePatterns.length > 0 && bFemalePatterns.length === 0) return 1;

            // Prefer voices without female indicators
            return aFemalePatterns.length - bFemalePatterns.length;
          });
        }

        // If we have candidates, return the best one
        if (candidates.length > 0) {
          const selectedVoice = candidates[0];
          console.log(`Selected voice for ${lang}:`, selectedVoice.name, selectedVoice.lang);
          return selectedVoice;
        }
      }

      // Fallback: Find any voice with matching language
      const fallbackVoice = voices.find((voice) => voice.lang.startsWith(lang));
      if (fallbackVoice) {
        console.log(`Fallback voice for ${lang}:`, fallbackVoice.name, fallbackVoice.lang);
        return fallbackVoice;
      }

      // Last resort: Return first available voice or undefined
      console.log(`No voice found for ${lang}, using browser default`);
      return voices.length > 0 ? voices[0] : undefined;
    } catch (error) {
      console.warn('Voice selection error:', error);
      return undefined;
    }
  }, []);

  const speakChunk = useCallback(
    (messageId: string) => {
      try {
        if (!isSpeakingRef.current || currentChunkIndexRef.current >= chunksRef.current.length) {
          cleanup();
          return;
        }

        const chunkText = chunksRef.current[currentChunkIndexRef.current];

        if (!chunkText || chunkText.trim().length === 0) {
          currentChunkIndexRef.current += 1;
          setTimeout(() => speakChunk(messageId), 50);
          return;
        }

        const utterance = new SpeechSynthesisUtterance(chunkText);

        const speechSpeed = settings?.speechSpeed || '1.0';
        const speedValue = parseFloat(speechSpeed.toString().replace('x', ''));
        utterance.rate = isNaN(speedValue) ? 1.0 : Math.min(Math.max(speedValue, 0.5), 2.0);
        utterance.pitch = 0.9;
        utterance.volume = 0.95;

        // Detect language from chunk text and select appropriate voice
        const detectedLang = detectTextLanguage(chunkText);
        const langMap: Record<string, string> = {
          en: 'en-US',
          hi: 'hi-IN',
          zh: 'zh-CN',
        };
        utterance.lang = langMap[detectedLang] || 'en-US';

        const selectedVoice = getVoiceForLanguage(detectedLang);
        if (selectedVoice) {
          utterance.voice = selectedVoice;
          utterance.lang = selectedVoice.lang;
        }

        console.log(
          'TTS Chunk:',
          chunkText.substring(0, 50),
          '| Lang:',
          detectedLang,
          '| Voice:',
          selectedVoice?.name
        );

        utterance.onstart = () => {
          setPlayingMessage(messageId);
          lastSpeakingTimeRef.current = Date.now();
        };

        // Track boundary events to detect if speech is progressing
        utterance.onboundary = () => {
          lastSpeakingTimeRef.current = Date.now();
        };

        utterance.onend = () => {
          lastSpeakingTimeRef.current = Date.now();
          currentChunkIndexRef.current += 1;
          // Android needs longer delay between chunks
          const delayMs = isAndroid() ? 250 : 80;
          setTimeout(() => {
            speakChunk(messageId);
          }, delayMs);
        };

        utterance.onerror = (event) => {
          if (event.error === 'interrupted' || event.error === 'canceled') {
            cleanup();
            return;
          }
          console.error('TTS error:', event.error);
          toast.error(t('sessions.ttsError') || 'Speech synthesis error');
          cleanup();
        };

        utteranceRef.current = utterance;

        // Android fix: cancel and ensure speech synthesis is ready
        if (isAndroid()) {
          // Cancel any pending speech
          window.speechSynthesis.cancel();

          // Android requires a user gesture and sometimes needs multiple attempts
          // Also needs to ensure the synthesis queue is clear
          setTimeout(() => {
            // Double-check synthesis is ready
            if (window.speechSynthesis.paused) {
              window.speechSynthesis.resume();
            }

            window.speechSynthesis.speak(utterance);

            // Android workaround: check if speech actually started after a delay
            setTimeout(() => {
              if (!window.speechSynthesis.speaking && isSpeakingRef.current) {
                console.log('Android: Speech failed to start, retrying...');
                window.speechSynthesis.cancel();
                window.speechSynthesis.speak(utterance);
              }
            }, 100);
          }, 50);
        } else {
          window.speechSynthesis.speak(utterance);
        }
      } catch (error) {
        console.error('Speak chunk error:', error);
        cleanup();
      }
    },
    [
      settings?.speechSpeed,
      detectTextLanguage,
      getVoiceForLanguage,
      setPlayingMessage,
      cleanup,
      t,
      isAndroid,
    ]
  );

  // Keep the ref updated so the watchdog can call it
  useEffect(() => {
    speakChunkRef.current = speakChunk;
  }, [speakChunk]);

  const speakMessage = useCallback(
    (messageId: string, messageText: string) => {
      try {
        if (!('speechSynthesis' in window)) {
          toast.error(t('sessions.ttsNotSupported'));
          return;
        }

        if (!messageText || messageText.trim().length === 0) {
          toast.error(t('sessions.noTextToSpeak') || 'No text to speak');
          return;
        }

        if (playingMessageId === messageId || currentMessageIdRef.current === messageId) {
          cleanup();
          return;
        }

        cleanup();

        console.log('Original TTS Text:', messageText);
        const cleanedText = cleanTextForTTS(messageText);
        console.log('Cleaned TTS Text:', cleanedText);

        if (!cleanedText || cleanedText.trim().length === 0) {
          toast.error(t('sessions.noTextToSpeak') || 'No text to speak');
          return;
        }

        // Android: speak entire text as single utterance (no chunking)
        if (isAndroid()) {
          setTimeout(() => {
            isSpeakingRef.current = true;
            currentMessageIdRef.current = messageId;

            const utterance = new SpeechSynthesisUtterance(cleanedText);

            const speechSpeed = settings?.speechSpeed || '1.0';
            const speedValue = parseFloat(speechSpeed.toString().replace('x', ''));
            utterance.rate = isNaN(speedValue) ? 1.0 : Math.min(Math.max(speedValue, 0.5), 2.0);
            utterance.pitch = 1.0;
            utterance.volume = 1.0;
            utterance.lang = 'en-US';

            // Get English voice
            const voices = window.speechSynthesis.getVoices();
            const englishVoice = voices.find(
              (v) => v.lang.startsWith('en_') || v.lang.startsWith('en-')
            );
            if (englishVoice) {
              utterance.voice = englishVoice;
              utterance.lang = englishVoice.lang;
            }

            console.log(
              'Android TTS: Speaking entire text with voice:',
              utterance.voice?.name || 'default'
            );

            utterance.onstart = () => {
              setPlayingMessage(messageId);
            };

            utterance.onend = () => {
              console.log('Android TTS: Finished');
              isSpeakingRef.current = false;
              currentMessageIdRef.current = null;
              setPlayingMessage(null);
            };

            utterance.onerror = (event) => {
              console.error('Android TTS error:', event.error);
              if (event.error !== 'interrupted' && event.error !== 'canceled') {
                toast.error(t('sessions.ttsError') || 'Speech synthesis error');
              }
              isSpeakingRef.current = false;
              currentMessageIdRef.current = null;
              setPlayingMessage(null);
            };

            window.speechSynthesis.cancel();
            window.speechSynthesis.speak(utterance);
          }, 50);
          return;
        }

        // Desktop/iOS: use chunked approach
        const chunks = splitTextIntoChunks(cleanedText, 150, false);

        if (!chunks || chunks.length === 0) {
          toast.error(t('sessions.noTextToSpeak') || 'No text to speak');
          return;
        }

        setTimeout(() => {
          chunksRef.current = chunks;
          currentChunkIndexRef.current = 0;
          isSpeakingRef.current = true;
          currentMessageIdRef.current = messageId;
          lastSpeakingTimeRef.current = Date.now();

          startResumeInterval();
          speakChunk(messageId);
        }, 50);
      } catch (error) {
        console.error('Speak message error:', error);
        toast.error(t('sessions.ttsError') || 'Failed to initialize speech');
        cleanup();
      }
    },
    [
      playingMessageId,
      cleanup,
      startResumeInterval,
      speakChunk,
      t,
      isAndroid,
      settings?.speechSpeed,
      setPlayingMessage,
    ]
  );

  const stopSpeaking = useCallback(() => {
    cleanup();
  }, [cleanup]);

  return { speakMessage, stopSpeaking };
};
