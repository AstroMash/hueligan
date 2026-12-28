// The subway car's measurements. art/train.mjs draws it from these, and the paint
// goes by them.

export const WIDTH = 2400;
export const HEIGHT = 715;
export const BODY =
    'M58 508V128Q60 62 150 44H2250Q2340 62 2342 128V508Q2342 516 2330 516H70Q58 516 58 508Z';
/** The sill the sides stand on */
export const LEDGE = 494;
/** The left of each pair of doors. Each door is 93 wide, with a gap of 4 between. */
export const DOORS = [335, 880, 1330, 1875];
/** [x, width] */
export const WINDOWS = [
    [650, 190],
    [1105, 190],
    [1560, 190],
];
/** Where the steel panels meet */
export const SEAMS = [150, 600, 862, 1200, 1545, 2110, 2250];
/** The top, bottom and spacing of the ridges */
export const RIDGES = [344, 496, 11];
