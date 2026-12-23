---
name: karpathy-guidelines
description: Apply Andrej Karpathy's ML/AI engineering principles — simplicity, empiricism, iteration, and avoiding premature abstraction — to AI and software projects.
metadata:
  author: Andrej Karpathy
  version: "1.0.0"
---

# Karpathy ML/AI Engineering Guidelines

## When to Use
Activate this skill when:
- Designing or architecting a machine learning system or AI pipeline
- Reviewing ML code for over-engineering, premature optimization, or unjustified complexity
- Debugging a model that isn't training or performing as expected
- Deciding between model architectures, training strategies, or data strategies
- Writing AI/ML code that should be simple, readable, and empirically grounded

---

## Core Philosophy

Andrej Karpathy's approach to ML engineering can be distilled into a few core tenets:

> "The most common mistake in ML is not to overfit — it is to trust complexity before trusting simplicity."

1. **Empiricism over intuition** — always measure, never guess
2. **Simplicity first** — start with the simplest possible baseline; earn complexity
3. **Fast iteration** — the engineer who iterates fastest wins
4. **Deep understanding** — read the data, understand the loss, know what the model sees
5. **Skepticism of black boxes** — if you can't explain why something works, you don't understand it

---

## The Karpathy Recipe for Training Neural Networks

### Phase 1: Become One With the Data
- **Look at your data.** Manually inspect hundreds of examples before writing any model code.
- Understand the distribution of labels, the noise level, the class imbalance, the edge cases.
- Write a dataset summary: N examples, class distribution, label noise estimate, example quirks.
- Identify preprocessing bugs early — data bugs are 10x more common than model bugs.
- Build a data visualization tool early so you can always look at samples + model predictions together.

### Phase 2: Set Up a Bulletproof Training + Evaluation Pipeline
- Implement your evaluation metric **before** training anything.
- Establish a fixed validation set that never changes throughout the project.
- Use a simple, deterministic baseline first (majority class, mean predictor, heuristic).
- Log everything: loss curves, gradient norms, learning rate, sample predictions.
- Use `torch.manual_seed` / `np.random.seed` to make runs reproducible.
- Set up automated testing: does loss go to 0 on a single batch? (Overfit a tiny dataset first.)

### Phase 3: Overfit a Small Model First
- Start with a tiny dataset (e.g., 10–100 examples) and a tiny model.
- Drive the training loss to near zero — if you can't overfit, your model, loss, or data pipeline is broken.
- Only after confirmed overfitting, scale up data and model size.
- Never jump straight to full dataset + full model — debugging is impossible.

### Phase 4: Regularize and Scale
- Once overfitting is confirmed, add regularization: dropout, weight decay, data augmentation.
- Scale data before scaling model — more data almost always beats bigger model.
- Scale model architecture gradually; justify each increase with a measured gain.
- Use learning rate scheduling; cosine annealing or linear warmup + decay.

### Phase 5: Squeeze Out the Gains
- Use hyperparameter search only after the pipeline is stable.
- Ensemble models as a final step, never as a first resort.
- Read error examples: look at the worst-performing samples to understand model failures.
- Look at prediction confidence; a miscalibrated model is often more insightful than raw accuracy.

---

## Simplicity Principles

### Don't add complexity until you've exhausted simplicity
- Try logistic regression / linear models before neural networks
- Try a small MLP before a Transformer
- Try a Transformer before a custom architecture
- Try a pretrained model before training from scratch

### The Complexity Budget
> "Every time you add a component to your model or pipeline, you are spending from a complexity budget. That budget is limited. Spend it wisely."

- Each added component must be justified by a **measured** improvement
- If two approaches perform the same, always prefer the simpler one
- Document why each architectural choice exists

### Avoid Premature Abstraction
- Don't build a framework before you know the patterns
- Write concrete, explicit code first; abstract only recurring patterns
- In ML, copy-paste is often better than over-abstraction; each experiment may need to differ
- One flat training script is better than a deeply abstracted config system (early on)

---

## Empiricism: Measure Everything

### What to Always Track
- Training loss vs. validation loss (look for divergence = overfitting)
- Gradient norms (exploding/vanishing gradients)
- Weight norms per layer
- Learning rate over time
- Sample predictions on a fixed validation batch every N steps
- Wall-clock time per training step (efficiency)

### The "Stare at the Loss" Mindset
- A loss that decreases too fast on a mini-batch = data leakage
- A loss that never decreases = wrong learning rate, wrong architecture, wrong data
- A training/val gap that grows = overfitting → regularize or get more data
- A flat loss = dead neurons, saturated activations, too-low learning rate

### Ablation Studies
- For every significant choice, run an ablation: does removing this component hurt?
- Ablations reveal what actually matters vs. what you think matters
- Publish or document ablation results even if the results are "boring"

---

## Debugging ML Code

### Checklist When Loss Is Not Decreasing
- [ ] Is the learning rate reasonable? (Try 1e-3 for Adam as a default start)
- [ ] Are labels correct? Print a batch of (input, label) pairs and check manually
- [ ] Is the loss function correct for the task? (Binary CE vs. categorical CE vs. MSE)
- [ ] Is gradient flowing? Check `param.grad` for None or zero
- [ ] Is data preprocessing deterministic and correct? Log raw + preprocessed samples
- [ ] Are you accidentally testing on training data? (Data leak)
- [ ] Does the model overfit on 1 batch? If not, the architecture or loss is broken
- [ ] Is batch normalization in eval mode during validation? (`model.eval()`)

### Checklist for Strange Validation Behavior
- [ ] Is the validation set truly held out from all training data?
- [ ] Are preprocessing and augmentation applied correctly (aug only on train)?
- [ ] Is the random seed fixed for validation sampling?
- [ ] Are you averaging loss correctly over variable-length sequences?

---

## Code Principles for ML Projects

### Readability
- Use clear variable names: `batch_size`, `num_layers`, `hidden_dim` — not `bs`, `nl`, `hd`
- Write a one-paragraph docstring for every model class describing its architecture and use
- Keep training loops explicit — don't hide the forward/backward/step in abstractions

### Reproducibility
- Log all hyperparameters and config to W&B, MLflow, or at minimum a JSON file
- Save model checkpoints with the config that generated them
- Use `requirements.txt` or `pyproject.toml` with pinned versions

### Experiment Management
- Name experiments clearly: `run_20241105_resnet50_lr1e3_aug_heavy`
- Never overwrite experiment results; always write to a new directory
- Keep a lab notebook (markdown file) of what you tried and what happened

---

## Anti-Patterns to Avoid

| Anti-Pattern | Karpathy's Take |
|---|---|
| Training on the full dataset before debugging | "You will waste weeks debugging in the dark" |
| Trusting a complex pipeline without verification | "Bugs hide in complexity" |
| Hyperparameter tuning before the model is correct | "Polishing a broken model" |
| Adding more layers when loss won't decrease | "More model is never the answer to a broken pipeline" |
| Skipping data inspection | "Your data is lying to you and you don't know it yet" |
| Abstracting too early | "Premature abstraction is the root of all ML evil" |
| Cherry-picking metrics | "If you're choosing your metric after seeing results, you're cheating" |
