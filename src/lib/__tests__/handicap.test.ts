import { calculateEffectiveHandicap, resolvePlayingHandicap } from '../handicap';

describe('calculateEffectiveHandicap', () => {
  // Test case 1: Equal handicaps - no strokes given
  test('should return [0, 0] when players have equal handicaps', () => {
    expect(calculateEffectiveHandicap(10, 10, 5)).toEqual([0, 0]);
    expect(calculateEffectiveHandicap(5, 5, 1)).toEqual([0, 0]);
    expect(calculateEffectiveHandicap(18, 18, 18)).toEqual([0, 0]);
  });

  // Test case 2: Player 1 has higher handicap
  test('should give strokes to player 1 when their handicap is higher', () => {
    // Player 1 has 5 higher handicap than player 2
    // For hole 1, which is typically harder, player 1 should get a stroke
    expect(calculateEffectiveHandicap(15, 10, 1)).toEqual([1, 0]);
    
    // For holes within the handicap difference, player 1 should get a stroke
    expect(calculateEffectiveHandicap(15, 10, 3)).toEqual([1, 0]);
    
    // For holes beyond the handicap difference, player 1 should not get a stroke
    expect(calculateEffectiveHandicap(15, 10, 6)).toEqual([0, 0]);
  });

  // Test case 3: Player 2 has higher handicap
  test('should give strokes to player 2 when their handicap is higher', () => {
    // Player 2 has 5 higher handicap than player 1
    // For hole 1, which is typically harder, player 2 should get a stroke
    expect(calculateEffectiveHandicap(10, 15, 1)).toEqual([0, 1]);
    
    // For holes within the handicap difference, player 2 should get a stroke
    expect(calculateEffectiveHandicap(10, 15, 4)).toEqual([0, 1]);
    
    // For holes beyond the handicap difference, player 2 should not get a stroke
    expect(calculateEffectiveHandicap(10, 15, 8)).toEqual([0, 0]);
  });

  // Test case 4: Large handicap difference
  test('should correctly distribute strokes when there is a large handicap difference', () => {
    expect(calculateEffectiveHandicap(24, 2, 1)).toEqual([2, 0]);
    expect(calculateEffectiveHandicap(24, 2, 4)).toEqual([2, 0]);
    expect(calculateEffectiveHandicap(24, 2, 5)).toEqual([1, 0]);
    expect(calculateEffectiveHandicap(24, 2, 18)).toEqual([1, 0]);

    expect(calculateEffectiveHandicap(180, 0, 18)).toEqual([10, 0]);
});

  // Test case 6: Zero handicap
  test('should handle zero handicap correctly', () => {
    // Player 2 has zero handicap, while player 1 has some handicap
    expect(calculateEffectiveHandicap(5, 0, 1)).toEqual([1, 0]);
    expect(calculateEffectiveHandicap(5, 0, 5)).toEqual([1, 0]);
    expect(calculateEffectiveHandicap(5, 0, 6)).toEqual([0, 0]);
    
    // Player 1 has zero handicap, while player 2 has some handicap
    expect(calculateEffectiveHandicap(0, 5, 1)).toEqual([0, 1]);
    expect(calculateEffectiveHandicap(0, 5, 5)).toEqual([0, 1]);
    expect(calculateEffectiveHandicap(0, 5, 6)).toEqual([0, 0]);
  });
});

describe('resolvePlayingHandicap', () => {
  const fullInputs = {
    handicapIndex: 18,
    slope: 113,
    courseRating: 72,
    par: 72,
    handicapAllowance: 100,
  };

  test('returns the override value as manual when set', () => {
    expect(resolvePlayingHandicap({ ...fullInputs, override: 12 })).toEqual({ value: 12, isManual: true });
    // Override is honored even if other inputs are missing
    expect(resolvePlayingHandicap({
      override: 7,
      handicapIndex: 20,
      handicapAllowance: 100,
    })).toEqual({ value: 7, isManual: true });
    // Zero is a valid override
    expect(resolvePlayingHandicap({ ...fullInputs, override: 0 })).toEqual({ value: 0, isManual: true });
  });

  test('falls back to formula when override is absent and inputs are present', () => {
    expect(resolvePlayingHandicap({ ...fullInputs, override: null })).toEqual({ value: 18, isManual: false });
    expect(resolvePlayingHandicap(fullInputs)).toEqual({ value: 18, isManual: false });
  });

  test('returns null when override absent and inputs incomplete', () => {
    expect(resolvePlayingHandicap({
      handicapIndex: 18,
      handicapAllowance: 100,
    })).toEqual({ value: null, isManual: false });
    expect(resolvePlayingHandicap({
      override: null,
      handicapIndex: 18,
      slope: 113,
      par: 72,
      handicapAllowance: 100,
    })).toEqual({ value: null, isManual: false });
  });
});
