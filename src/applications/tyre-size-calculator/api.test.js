import * as api from './api';

describe('tyre-size-calculator api tests', () => {
  describe('getCircumference', () => {
    test.each([
      ['0.00', 'metric', 0, 0, 0],
      ['0.00', 'imperial', 0, 0, 0],
      ['1658.76', 'metric', 100, 10, 20],
      ['65.31', 'imperial', 100, 10, 20]])(
        "returns %p %p for tyre %p/%p R%p",
        (expectedResult, unit, width, profile, radius) => {
          //act
          const tyre = {
            id: 0,
            profile: profile,
            radius: radius,
            width: width
          }

          // assert
          expect(api.getCircumference(tyre, unit)).toBe(expectedResult);
        }
      );
  });

  describe('getDiameter', () => {
    test.each([
      ['0.00', 'metric', 0, 0, 0],
      ['0.00', 'imperial', 0, 0, 0],
      ['381.00', 'metric', 0, 0, 15],
      ['15.00', 'imperial', 0, 0, 15],
      ['401.00', 'metric', 100, 10, 15],
      ['15.79', 'imperial', 100, 10, 15]])(
        "returns %p %p for tyre %p/%p R%p",
        (expectedResult, unit, width, profile, radius) => {
          //act
          const tyre = {
            id: 0,
            profile: profile,
            radius: radius,
            width: width
          }

          // assert
          expect(api.getDiameter(tyre, unit)).toBe(expectedResult);
        }
      );
  });

  describe('getRadius', () => {
    test.each([
      ['0.00', 'metric', 0, 0, 0],
      ['0.00', 'imperial', 0, 0, 0],
      ['190.50', 'metric', 0, 0, 15],
      ['7.50', 'imperial', 0, 0, 15],
      ['200.50', 'metric', 100, 10, 15],
      ['7.89', 'imperial', 100, 10, 15]])(
        "returns %p %p for tyre %p/%p R%p",
        (expectedResult, unit, width, profile, radius) => {
          //act
          const tyre = {
            id: 0,
            profile: profile,
            radius: radius,
            width: width
          }

          // assert
          expect(api.getRadius(tyre, unit)).toBe(expectedResult);
        }
      );
  });

  describe('getRotations', () => {
    test.each([
      ['Infinity', 'metric', 0, 0, 0],
      ['Infinity', 'imperial', 0, 0, 0],
      ['602.86', 'metric', 100, 10, 20],
      ['970.21', 'imperial', 100, 10, 20],
      ['571.98', 'metric', 195, 45, 15],
      ['920.52', 'imperial', 195, 45, 15],
      ['44.96', 'metric', 1000, 100, 200]])(
        "returns %p %p for tyre %p/%p R%p",
        (expectedResult, unit, width, profile, radius) => {
          //act
          const tyre = {
            id: 0,
            profile: profile,
            radius: radius,
            width: width
          }

          // assert
          expect(api.getRotations(tyre, unit)).toBe(expectedResult);
        }
      );
  });

  describe('getSidewall', () => {
    test.each([
      ['0.00', 'metric', 0, 0, 0],
      ['0.00', 'imperial', 0, 0, 0],      
      ['10.00', 'metric', 100, 10, 0],
      ['0.39', 'imperial', 100, 10, 0],
      ['10.00', 'metric', 100, 10, 20],
      ['0.39', 'imperial', 100, 10, 20]])(
        "returns %p %p for tyre %p/%p R%p",
        (expectedResult, unit, width, profile, radius) => {
          //act
          const tyre = {
            id: 0,
            profile: profile,
            radius: radius,
            width: width
          }

          // assert
          expect(api.getSidewall(tyre, unit)).toBe(expectedResult);
        }
      );
  });
});
