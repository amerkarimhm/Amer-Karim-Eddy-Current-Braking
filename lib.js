/*
 * Eddy current braking: the emf a spinning disc generates in a magnetic field, and the power and torque that stop it.
 * Every number on the page comes from this file, and the tests run this file.
 * Amer Karim - MIT
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.EddyCurrent = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function fail(message) {
    throw new Error(message);
  }

  function number(value, message) {
    var v = Number(value);
    if (!isFinite(v)) fail(message);
    return v;
  }

  function positive(value, message) {
    var v = Number(value);
    if (!isFinite(v) || v <= 0) fail(message);
    return v;
  }

  // The emf between the centre of a disc and its rim: E = ½ B ω a².
  function discEmf(options) {
    var b = positive(options.fieldT, 'كثافة الفيض المغناطيسي لازم تكون أكبر من صفر');
    var rpm = positive(options.rpm, 'السرعة لازم تكون أكبر من صفر');
    var a = positive(options.radiusM, 'نصف قطر القرص لازم يكون أكبر من صفر');
    var omega = 2 * Math.PI * rpm / 60;
    return { emf: 0.5 * b * omega * a * a, omega: omega, rimSpeed: omega * a };
  }

  // The current the emf drives through the disc's resistance, and the power it burns.
  function brakingPower(options) {
    var e = discEmf(options);
    var r = positive(options.resistanceOhm, 'المقاومة لازم تكون أكبر من صفر');
    var current = e.emf / r;
    return { emf: e.emf, omega: e.omega, current: current, power: e.emf * e.emf / r };
  }

  // The braking torque that power corresponds to: torque = power / omega.
  function brakingTorque(options) {
    var p = brakingPower(options);
    return { emf: p.emf, omega: p.omega, current: p.current, power: p.power, torque: p.power / p.omega };
  }

  // How long the disc's own kinetic energy takes to burn off at that power.
  function stopTime(options) {
    var t = brakingTorque(options);
    var mass = positive(options.massKg, 'كتلة القرص لازم تكون أكبر من صفر');
    var a = positive(options.radiusM, 'نصف قطر القرص لازم يكون أكبر من صفر');
    var inertia = 0.5 * mass * a * a;
    var kinetic = 0.5 * inertia * t.omega * t.omega;
    return { inertia: inertia, kineticJ: kinetic, torque: t.torque, power: t.power, seconds: kinetic / t.power };
  }

  // The same disc at a list of speeds, so the braking can be seen growing with speed.
  function speedTable(options) {
    var list = options.rpms && options.rpms.length ? options.rpms : [60, 120, 240, 480, 960];
    return list.map(function (rpm) {
      var row = brakingTorque({
        fieldT: options.fieldT, rpm: rpm, radiusM: options.radiusM, resistanceOhm: options.resistanceOhm
      });
      return { rpm: rpm, emf: row.emf, power: row.power, torque: row.torque };
    });
  }

  return {
    discEmf: discEmf,
    brakingPower: brakingPower,
    brakingTorque: brakingTorque,
    stopTime: stopTime,
    speedTable: speedTable
  };
});
