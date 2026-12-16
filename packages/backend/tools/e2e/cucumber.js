/** @type {Partial<import('@cucumber/cucumber').IConfiguration>} */
const configuration = {
  format: ['progress'],
  import: ['./lib/**/hooks/*.js', './lib/**/steps/*.js'],
  paths: ['./features/**/*.feature'],
  strict: true,
};

export default configuration;
