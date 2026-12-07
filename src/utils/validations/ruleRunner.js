import cloneDeep from 'lodash/cloneDeep';

export const ruleRunner = (field, name, validations) => (state) => {
  for (const validate of validations) {
    const errorMessageFunc = validate(state[field], state);
    const message = errorMessageFunc?.(name);
    if (message) {
      return { [field]: message };
    }
  }
  return null;
};

export const run = (field, state, runners) => {
  let newState = cloneDeep(state);
  if (!newState.touched) newState.touched = [];
  let newRunners = Object.keys(runners).map((key) =>
    ruleRunner(key, runners[key].label, runners[key].validator)
  );

  newRunners = newRunners.reduce((memo, runner) => {
    if (!newState.touched.includes(field)) {
      newState.touched.push(field);
    }
    return Object.assign(memo, runner(newState));
  }, {});

  newRunners = Object.keys(newRunners).reduce((acc, key) => {
    if (newState.touched.includes(key)) {
      acc[key] = newRunners[key];
    }
    return acc;
  }, {});
  return newRunners;
};

export const runAll = (state, runners) => {
  let newState = cloneDeep(state);
  if (!newState.touched) newState.touched = [];
  let newRunners = [];
  for (const key of Object.keys(runners)) {
    if (!newState.touched.includes(key)) {
      newState.touched.push(key);
    }
    newRunners.push(ruleRunner(key, runners[key].label, runners[key].validator));
  }
  newRunners = newRunners.reduce((memo, runner) => Object.assign(memo, runner(newState)), {});
  return newRunners;
};
