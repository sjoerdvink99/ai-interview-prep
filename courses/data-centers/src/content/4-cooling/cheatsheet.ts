import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    airflow: 'Keep hot and cold air apart first, and then slow the fans down.',
    'temperature-and-humidity': 'Servers do well at 18 to 27 °C, as long as no surface is colder than the dew point.',
    'chillers-and-heat-rejection':
      'Heat leaves by itself when the water is warmer than the outside air, and otherwise a chiller must push it.',
    'liquid-cooling': 'A small clean loop cools the chips, and a CDU hands the heat to the loop of the building.',
    'reusing-the-heat': 'There is plenty of waste heat, but it is lukewarm and must be lifted to be useful.',
  },
  formulas: [
    ['P = P_{\\text{full}} \\times s^3', 'Power of a fan at a share $s$ of its full speed'],
    ['\\text{COP} = Q / W', 'Heat $Q$ moved for each unit of electricity $W$'],
  ],
  terms: [
    ['Recirculation', 'Hot air that slips back to the front of a server'],
    ['Bypass', 'Cold air that returns without cooling anything'],
    ['Dew point', 'The temperature at which air is full and water appears'],
    ['Free cooling', 'Cooling with outside air while the chiller is off'],
    ['CDU', 'Pumps and a heat exchanger between the rack loop and the building loop'],
    ['Lift', 'The gap between the temperature you have and the one you need'],
  ],
  numbers: [
    ['Recommended air, ASHRAE 2021', '18 to 27 °C'],
    ['Allowable air, class A1', '15 to 32 °C'],
    ['Recommended dew point', '−9 to 15 °C'],
    ['COP of a large chiller, water and air', 'about 7 and 3.2'],
    ['Free hours for water of 20 °C, Stockholm 2025', '5,795 of 8,760'],
    ['Flow of a GB300 rack at 25 and 45 °C', '59 and 177 L/min'],
    ['Heat to the air, GB300 and Vera Rubin', '10% and 4%'],
    ['Classic heating network, Odense', '70 to 75 °C'],
  ],
  rules: [
    'Close the gaps before you turn up the fans.',
    'Two fans at half speed use a quarter of the power of one at full speed.',
    'Warmer water means more hours without a chiller.',
    'A cooling tower saves electricity and uses water, and a dry cooler does the opposite.',
    'Heat reuse needs a network nearby and does not change the PUE.',
  ],
} satisfies Cheatsheet
