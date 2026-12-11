/**
 * Complete hand-written AI/ML Course (Basic -> Intermediate -> Advanced)
 * 6 chapters with verified pure Python 3 implementations + exact outputs, tables/diagrams,
 * hints & hidden solutions, and gate test questions.
 */

export const AI_ML_CURRICULUM = [
  {
    levelName: 'Basic',
    levelOrder: 1,
    levelDescription: 'Supervised vs unsupervised learning, Linear Regression, Gradient Descent, and classification metrics.',
    chapters: [
      {
        chapterOrder: 1,
        title: 'ML Foundations, Linear Regression & Gradient Descent',
        topic: 'Linear Regression & Gradient Descent',
        summary: 'Train a regression line from scratch using MSE loss and gradient descent, and balance bias vs variance.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'Gradient Descent, Step-by-Step',
            channel: 'StatQuest with Josh Starmer',
            url: 'https://www.youtube.com/watch?v=sDv4f4s2SB8',
            duration: '23 min'
          }
        ],
        notesMarkdown: `# ML Foundations, Linear Regression & Gradient Descent

## 1. Loss Functions, Gradient Descent & Bias-Variance Tradeoff

### Definition
**Linear Regression** predicts a continuous number using \`y_hat = w*x + b\`, and **Gradient Descent** iteratively nudges weights \`w, b\` downhill along the negative gradient to minimize **Mean Squared Error (MSE)** loss.

### Detailed Theory: What, Why & How It Works

\`\`\`diagram
Initialize (w, b) ---> Predict y_hat ---> Compute MSE Loss ---> Compute Gradients (dw, db) ---> Update w -= lr * dw
\`\`\`

| Regime | Training Error | Validation Error | Cause & Fix |
| --- | --- | --- | --- |
| **Underfitting (High Bias)** | High | High | Model too simple -> add features / model capacity |
| **Good Fit** | Low | Low | Balanced capacity & regularization |
| **Overfitting (High Variance)** | Very Low | High | Memorized noise -> more data, L2 regularization, simpler model |

### Real-Life Example
Gradient descent is like **walking down a foggy mountain** at night: you feel which direction slopes steepest downhill beneath your feet and take a step proportional to the **learning rate (\`lr\`)**. Too tiny = takes forever; too huge = you jump wildly across the valley!

### Syntax
\`\`\`python
y_hat = w * x + b
dw = (2 / n) * sum((w * xi + b - yi) * xi for xi, yi in zip(xs, ys))
w -= lr * dw
\`\`\`

### Sample Program & Output
\`\`\`python
# Fit y = 2x + 3 from scratch using batch gradient descent
xs = [1.0, 2.0, 3.0, 4.0]
ys = [5.0, 7.0, 9.0, 11.0]
w, b, lr = 0.0, 0.0, 0.05
n = len(xs)

for _ in range(400):
    dw = (2 / n) * sum((w * x + b - y) * x for x, y in zip(xs, ys))
    db = (2 / n) * sum((w * x + b - y) for x, y in zip(xs, ys))
    w -= lr * dw
    b -= lr * db

print(f"Learned: w={w:.2f}, b={b:.2f}")
print(f"Predict x=5: {w * 5 + b:.2f}")
\`\`\`

**Output:**
\`\`\`output
Learned: w=2.00, b=3.00
Predict x=5: 13.00
\`\`\`

### Line-by-Line Explanation
- **Lines 2–5:** Sets up 4 training points lying on \`y = 2x + 3\` and starts weights at \`0\`.
- **Lines 7–11:** Computes exact partial derivatives \`dw, db\` of MSE and steps downhill for 400 epochs.
- **Lines 13–14:** Converges cleanly to \`w = 2.00, b = 3.00\` and predicts \`13.00\` at \`x = 5\`.

### Key Points to Remember
- **Learning rate (\`lr\`)** is the most critical hyperparameter: too high causes divergence (\`NaN\`); too low stalls progress.
- Always evaluate generalization on a held-out **validation/test set**, never training error alone.

### Common Mistakes
- **Choosing a huge learning rate like \`lr = 1.0\` on unscaled features:** Gradients explode to \`inf\`/\`nan\`.
- **Evaluating only on training data:** Hides severe overfitting completely.

### Interview Questions & Answers
- **Q1: What is the difference between L1 (Lasso) and L2 (Ridge) regularization?**
  **Answer:** L2 adds \`lambda * sum(w^2)\`, shrinking weights smoothly toward zero; L1 adds \`lambda * sum(|w|)\`, driving unimportant weights to **exact zero** (automatic feature selection).
- **Q2: Why is Stochastic/Mini-Batch Gradient Descent used instead of full-batch GD on huge datasets?**
  **Answer:** Computing the exact gradient over 10 million rows per step is too slow and memory-heavy; mini-batches (e.g., 32–256 samples) update weights rapidly and help escape shallow local minima.

### Practice Problems

**Problem 1:** Compute the Mean Squared Error (MSE) between \`y_true = [3, 5, 7]\` and \`y_pred = [2.5, 5.5, 6.0]\`.

<details>
<summary>Show Hint</summary>
Average \`(yt - yp) ** 2\` over all 3 pairs.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
y_true = [3, 5, 7]
y_pred = [2.5, 5.5, 6.0]
mse = sum((t - p) ** 2 for t, p in zip(y_true, y_pred)) / len(y_true)
print(f"MSE: {mse:.4f}")
\`\`\`

**Output:**
\`\`\`output
MSE: 0.5000
\`\`\`
</details>`,
        questions: [
          {
            prompt: 'A model achieves 99% training accuracy but only 61% validation accuracy. What is happening?',
            options: ['Underfitting (high bias)', 'Overfitting (high variance)', 'Perfect generalization', 'Zero gradient'],
            correctOptionIndex: 1,
            explanation: 'A large gap between low training error and high validation error signals overfitting.'
          },
          {
            prompt: 'What happens when the Gradient Descent learning rate is set far too high?',
            options: ['Always finds global minimum faster', 'Overshoots the minimum and can diverge to NaN', 'Turns regression into classification', 'Reduces bias to zero'],
            correctOptionIndex: 1,
            explanation: 'Excessive step sizes bounce across and climb out of the loss valley.'
          },
          {
            prompt: 'Which regularization penalty encourages sparsity by driving weak feature weights to exact zero?',
            options: ['L1 (Lasso)', 'L2 (Ridge)', 'Dropout only', 'Batch size'],
            correctOptionIndex: 0,
            explanation: 'The L1 diamond constraint corners hit axes at exact zeros, performing feature selection.'
          },
          {
            prompt: 'Which loss function is standard for Linear Regression?',
            options: ['Cross-Entropy', 'Mean Squared Error (MSE)', 'Hinge Loss', 'Cosine Similarity'],
            correctOptionIndex: 1,
            explanation: 'MSE penalizes squared prediction errors and gives a smooth convex bowl for linear regression.'
          },
          {
            prompt: 'What does high bias (underfitting) look like on training and validation sets?',
            options: ['Low train error, high val error', 'High train error AND high val error', 'Zero error on both', 'Low val error, high train error'],
            correctOptionIndex: 1,
            explanation: 'An underfit model is too simple to capture the underlying signal even on training data.'
          }
        ]
      },
      {
        chapterOrder: 2,
        title: 'Classification, Logistic Regression & Evaluation Metrics',
        topic: 'Classification & Metrics',
        summary: 'Predict probabilities with sigmoid, build confusion matrices, and optimize Precision, Recall, and F1.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'Confusion Matrix, Precision, Recall & F1',
            channel: 'StatQuest with Josh Starmer',
            url: 'https://www.youtube.com/watch?v=Kdsp6soqA7o',
            duration: '14 min'
          }
        ],
        notesMarkdown: `# Classification, Logistic Regression & Evaluation Metrics

## 1. Sigmoid, Confusion Matrix & Precision vs Recall

### Definition
**Logistic Regression** squashes a linear score through the **sigmoid function** \`1 / (1 + e^-z)\` to output a probability in \`(0, 1)\`, and **Precision / Recall / F1** evaluate classifiers honestly—especially on **imbalanced classes**.

### Detailed Theory: What, Why & How It Works
- **Why Accuracy lies on imbalanced datasets:** If 99% of emails are non-spam, a dumb model that always predicts "Not Spam" gets **99% accuracy** while catching **0% of spam**!

| Metric | Formula | Optimize When... |
| --- | --- | --- |
| **Precision** | \`TP / (TP + FP)\` | False positives are costly (spam filter blocking real job offers) |
| **Recall** | \`TP / (TP + FN)\` | False negatives are costly (cancer screening, fraud detection) |
| **F1 Score** | \`2 * P * R / (P + R)\` | You need a balanced harmonic mean on imbalanced classes |

### Real-Life Example
In airport baggage screening, **Recall** is paramount (you cannot miss a dangerous item = False Negative), whereas in a spam filter, high **Precision** matters so important placement emails don't land in Spam (False Positive).

### Syntax
\`\`\`python
import math
prob = 1.0 / (1.0 + math.exp(-z))
pred = 1 if prob >= threshold else 0
\`\`\`

### Sample Program & Output
\`\`\`python
import math

def sigmoid(z):
    return 1.0 / (1.0 + math.exp(-z))

y_true = [1, 1, 1, 0, 0, 0, 0, 0]
y_pred = [1, 1, 0, 1, 0, 0, 0, 0]

tp = sum(t == 1 and p == 1 for t, p in zip(y_true, y_pred))
fp = sum(t == 0 and p == 1 for t, p in zip(y_true, y_pred))
fn = sum(t == 1 and p == 0 for t, p in zip(y_true, y_pred))

precision = tp / (tp + fp)
recall = tp / (tp + fn)
f1 = 2 * precision * recall / (precision + recall)

print(f"sigmoid(0)={sigmoid(0):.2f}, sigmoid(2)={sigmoid(2):.2f}")
print(f"TP={tp}, FP={fp}, FN={fn} -> P={precision:.3f}, R={recall:.3f}, F1={f1:.3f}")
\`\`\`

**Output:**
\`\`\`output
sigmoid(0)=0.50, sigmoid(2)=0.88
TP=2, FP=1, FN=1 -> P=0.667, R=0.667, F1=0.667
\`\`\`

### Line-by-Line Explanation
- **Lines 3–4:** Implements the sigmoid squashing function mapping any real score to \`(0, 1)\`.
- **Lines 9–15:** Computes TP, FP, FN directly from predictions and derives Precision, Recall, and harmonic-mean F1 (\`0.667\`).

### Key Points to Remember
- Adjusting the decision **threshold** (default \`0.5\`) trades off Precision vs Recall (raising threshold increases Precision and lowers Recall).
- **ROC-AUC** measures ranking quality across all thresholds; **PR-AUC** is even more informative on heavily imbalanced positives.

### Common Mistakes
- **Reporting only Accuracy on a 98/2 imbalanced dataset:** Always include Confusion Matrix, Precision, Recall, and F1/PR-AUC.
- **Using MSE loss for Logistic Regression:** Non-convex with sigmoid; always use **Binary Cross-Entropy (Log Loss)**.

### Interview Questions & Answers
- **Q1: Why does F1 use the harmonic mean instead of the arithmetic mean of Precision and Recall?**
  **Answer:** Harmonic mean heavily penalizes extreme imbalance: if Precision = 1.0 and Recall = 0.0, arithmetic average is 0.50 (misleading), while F1 is **0.0**.
- **Q2: How does raising the classification threshold from 0.5 to 0.8 affect Precision and Recall?**
  **Answer:** The model predicts Positive only when very confident, so False Positives drop (**Precision rises**), while more real positives are missed (**Recall drops**).

### Practice Problems

**Problem 1:** Given \`TP=40, FP=10, FN=10\`, compute Precision, Recall, and F1.

<details>
<summary>Show Hint</summary>
\`P = 40 / 50\`, \`R = 40 / 50\`, \`F1 = 2*P*R/(P+R)\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
tp, fp, fn = 40, 10, 10
p = tp / (tp + fp)
r = tp / (tp + fn)
f1 = 2 * p * r / (p + r)
print(f"P={p:.2f}, R={r:.2f}, F1={f1:.2f}")
\`\`\`

**Output:**
\`\`\`output
P=0.80, R=0.80, F1=0.80
\`\`\`
</details>`,
        questions: [
          {
            prompt: 'Why is Accuracy misleading on a dataset with 99% negative and 1% positive cases?',
            options: ['Accuracy is always 0%', 'Predicting all negatives yields 99% accuracy with 0% recall on the minority class', 'Accuracy requires neural networks', 'Negative cases cannot be counted'],
            correctOptionIndex: 1,
            explanation: 'A trivial majority-class predictor looks 99% accurate while failing completely on positives.'
          },
          {
            prompt: 'Which metric equals TP / (TP + FN)?',
            options: ['Precision', 'Recall (Sensitivity)', 'Specificity', 'MSE'],
            correctOptionIndex: 1,
            explanation: 'Recall measures the fraction of actual positives correctly caught.'
          },
          {
            prompt: 'What is the output of sigmoid(0)?',
            options: ['0.0', '0.5', '1.0', '-1.0'],
            correctOptionIndex: 1,
            explanation: '1 / (1 + e^0) = 1 / 2 = 0.5.'
          },
          {
            prompt: 'Which loss function is standard for training Logistic Regression?',
            options: ['Binary Cross-Entropy (Log Loss)', 'R-squared', 'Manhattan distance', 'Cosine loss'],
            correctOptionIndex: 0,
            explanation: 'Binary Cross-Entropy is convex for Logistic Regression and strongly penalizes confident wrong predictions.'
          },
          {
            prompt: 'What usually happens when you LOWER the positive probability threshold from 0.5 to 0.2?',
            options: ['Recall increases (or stays same), Precision typically decreases', 'Both drop to 0', 'Recall becomes 0', 'Threshold has no effect'],
            correctOptionIndex: 0,
            explanation: 'Predicting more positives catches more true positives (higher recall) at the cost of more false positives.'
          }
        ]
      }
    ]
  },
  {
    levelName: 'Intermediate',
    levelOrder: 2,
    levelDescription: 'Decision trees, Random Forest vs Gradient Boosting, K-Means clustering, and PCA.',
    chapters: [
      {
        chapterOrder: 1,
        title: 'Decision Trees, Ensembles & Cross-Validation',
        topic: 'Trees, Ensembles & CV',
        summary: 'Compute Gini impurity and Entropy, contrast Bagging (Random Forest) vs Boosting (XGBoost), and run K-Fold CV.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'Random Forests & Gradient Boosting Explained',
            channel: 'StatQuest with Josh Starmer',
            url: 'https://www.youtube.com/watch?v=J4Wdy0Wc_xQ',
            duration: '18 min'
          }
        ],
        notesMarkdown: `# Decision Trees, Ensembles & Cross-Validation

## 1. Gini Impurity, Bagging vs Boosting & K-Fold CV

### Definition
A **Decision Tree** splits data recursively to maximize node purity (lowest **Gini** or **Entropy**), and **Ensemble methods** combine many trees—in parallel (**Bagging / Random Forest**) or sequentially (**Gradient Boosting**)—to achieve state-of-the-art tabular accuracy.

### Detailed Theory: What, Why & How It Works

| Ensemble Family | How Trees Are Trained | Primary Error Reduced | Classic Example |
| --- | --- | --- | --- |
| **Bagging** | Parallel on bootstrap samples + feature subsets | **Variance** (prevents overfitting) | Random Forest |
| **Boosting** | Sequentially—each tree corrects prior residuals | **Bias** (and variance with shrinkage) | Gradient Boosting, XGBoost, LightGBM |

- **Gini Impurity:** \`Gini = 1 - sum(p_k^2)\`. A pure node (\`100%\` one class) has \`Gini = 0.0\`; a 50/50 binary split has maximum impurity \`0.5\`.

### Real-Life Example
**Bagging** is asking 100 independent doctors for a diagnosis and taking the majority vote; **Boosting** is a relay team where each specialist focuses specifically on the tough cases the previous specialist misdiagnosed.

### Syntax
\`\`\`python
gini = 1.0 - sum((c / total) ** 2 for c in class_counts)
\`\`\`

### Sample Program & Output
\`\`\`python
def gini(counts):
    total = sum(counts)
    return round(1.0 - sum((c / total) ** 2 for c in counts), 4)

# Parent: 5 Pass, 5 Fail -> Split into Left [5 Pass, 0 Fail] and Right [0 Pass, 5 Fail]
parent_g = gini([5, 5])
left_g = gini([5, 0])
right_g = gini([0, 5])
gain = parent_g - (0.5 * left_g + 0.5 * right_g)

print("Parent Gini:", parent_g, "| Child Ginis:", left_g, right_g)
print("Impurity reduction (gain):", round(gain, 4))
\`\`\`

**Output:**
\`\`\`output
Parent Gini: 0.5 | Child Ginis: 0.0 0.0
Impurity reduction (gain): 0.5
\`\`\`

### Line-by-Line Explanation
- **Lines 1–3:** Computes Gini impurity for any list of class counts.
- **Lines 6–12:** Demonstrates a perfect split dropping impurity from \`0.5\` to \`0.0\`, achieving maximum gain \`0.5\`.

### Key Points to Remember
- Unpruned deep decision trees easily memorize training data (100% train accuracy, poor generalization)—control \`max_depth\` and \`min_samples_leaf\`.
- Use **Stratified K-Fold CV** for classification so every fold preserves the original class ratio.

### Common Mistakes
- **Tuning hyperparameters directly on the test set:** Overfits the test set; use K-Fold CV on training data and touch the test set only once at the end.
- **Using too many deep boosting trees without learning-rate shrinkage:** Boosting can overfit noisy labels if unchecked.

### Interview Questions & Answers
- **Q1: Why does Random Forest sample a random subset of features at every split?**
  **Answer:** It decorrelates the trees so one dominant feature doesn't make all 100 trees look identical, yielding far greater variance reduction when averaged.
- **Q2: Compare Bagging vs Boosting in one sentence.**
  **Answer:** Bagging trains independent deep trees in parallel to cut variance, whereas Boosting trains shallow trees sequentially on prior errors to cut bias.

### Practice Problems

**Problem 1:** Compute Gini impurity for a node containing \`8\` Pass and \`2\` Fail students.

<details>
<summary>Show Hint</summary>
\`1 - (0.8^2 + 0.2^2) = 1 - (0.64 + 0.04)\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
counts = [8, 2]
total = sum(counts)
g = 1.0 - sum((c / total) ** 2 for c in counts)
print(f"Gini: {g:.2f}")
\`\`\`

**Output:**
\`\`\`output
Gini: 0.32
\`\`\`
</details>`,
        questions: [
          {
            prompt: 'What is the Gini impurity of a completely pure node (all samples belong to one class)?',
            options: ['0.0', '0.5', '1.0', '-1.0'],
            correctOptionIndex: 0,
            explanation: '1 - (1^2) = 0.0 indicates zero impurity.'
          },
          {
            prompt: 'How does Random Forest primarily improve over a single Decision Tree?',
            options: ['Increases bias', 'Reduces variance by averaging many decorrelated trees (bagging)', 'Eliminates labels', 'Sorts strings'],
            correctOptionIndex: 1,
            explanation: 'Bootstrap sampling plus random feature subsets decorrelate trees and cut variance.'
          },
          {
            prompt: 'How does Gradient Boosting train its ensemble of trees?',
            options: ['All trees independently at random', 'Sequentially, where each new tree fits the residual errors of the ensemble so far', 'Only one tree of depth 100', 'Without labels'],
            correctOptionIndex: 1,
            explanation: 'Boosting adds trees sequentially to correct prior prediction residuals.'
          },
          {
            prompt: 'Why use Stratified K-Fold CV on imbalanced classification datasets?',
            options: ['Faster sorting', 'Preserves the exact class ratio inside every fold', 'Removes features', 'Uses no validation set'],
            correctOptionIndex: 1,
            explanation: 'Stratification prevents a fold from accidentally getting too few minority-class examples.'
          },
          {
            prompt: 'What happens if a single decision tree grows with unlimited max_depth on noisy data?',
            options: ['Underfits severely', 'Overfits by memorizing noise down to 1-sample leaves', 'Always achieves 100% test accuracy', 'Refuses to run'],
            correctOptionIndex: 1,
            explanation: 'Unconstrained trees memorize training quirks and lose generalization.'
          }
        ]
      },
      {
        chapterOrder: 2,
        title: 'Unsupervised Learning, K-Means & PCA',
        topic: 'Clustering & Dimensionality Reduction',
        summary: 'Discover natural segments without labels using K-Means clustering and compress correlated dimensions with PCA.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'K-Means Clustering & PCA Step-by-Step',
            channel: 'StatQuest with Josh Starmer',
            url: 'https://www.youtube.com/watch?v=4b5d3muPQmA',
            duration: '15 min'
          }
        ],
        notesMarkdown: `# Unsupervised Learning, K-Means & PCA

## 1. K-Means Iterative Clustering & Dimensionality Reduction

### Definition
**Unsupervised learning** discovers hidden structure in **unlabeled** data: **K-Means** partitions points into \`K\` clusters around centroids, and **PCA (Principal Component Analysis)** projects high-dimensional data onto orthogonal axes of maximum variance.

### Detailed Theory: What, Why & How It Works

\`\`\`diagram
Pick K Centroids ---> Assign each point to nearest centroid ---> Recompute centroid means ---> Repeat until convergence
\`\`\`

- **Choosing \`K\`:** Plot inertia (Within-Cluster Sum of Squares) vs \`K\` and look for the **Elbow point**, or maximize the **Silhouette Score** (\`-1\` to \`+1\`, higher = tighter, better-separated clusters).
- **Scale first!** Both K-Means (Euclidean distance) and PCA (variance) require standardized features first.

### Real-Life Example
Grouping students into natural study personas (e.g., "Strong Coding / Needs Aptitude", "Balanced All-Rounder", "Beginner Starter") without pre-existing labels is **K-Means clustering**.

### Syntax
\`\`\`python
# Assign each point to nearest centroid by squared Euclidean distance
cluster = min(range(len(centroids)), key=lambda c: dist2(point, centroids[c]))
\`\`\`

### Sample Program & Output
\`\`\`python
def dist2(a, b):
    return sum((x - y) ** 2 for x, y in zip(a, b))

points = [(1, 2), (2, 1), (1, 1), (8, 9), (9, 8), (8, 8)]
centroids = [(1.0, 2.0), (8.0, 9.0)]

for _ in range(5):
    clusters = [[], []]
    for p in points:
        idx = 0 if dist2(p, centroids[0]) <= dist2(p, centroids[1]) else 1
        clusters[idx].append(p)
    centroids = [
        (round(sum(p[0] for p in cl) / len(cl), 2), round(sum(p[1] for p in cl) / len(cl), 2))
        for cl in clusters
    ]

print("Cluster sizes:", [len(c) for c in clusters])
print("Final centroids:", centroids)
\`\`\`

**Output:**
\`\`\`output
Cluster sizes: [3, 3]
Final centroids: [(1.33, 1.33), (8.33, 8.33)]
\`\`\`

### Line-by-Line Explanation
- **Lines 4–5:** Defines two clearly separated 2D point clouds and initializes two centroids.
- **Lines 7–15:** Alternates assignment and centroid-mean recomputation until converging cleanly to \`(1.33, 1.33)\` and \`(8.33, 8.33)\`.

### Key Points to Remember
- K-Means is sensitive to random initialization—use **K-Means++** and run multiple restarts (\`n_init\`).
- K-Means assumes roughly spherical, similar-sized clusters; for arbitrary shapes or noise, use **DBSCAN**.

### Common Mistakes
- **Running PCA or K-Means without standardizing units:** Large-unit columns hijack variance and distance.
- **Picking \`K\` strictly by lowest inertia:** Inertia always decreases as \`K -> n\` (reaching 0 at \`K = n\`); use Elbow or Silhouette!

### Interview Questions & Answers
- **Q1: How does K-Means++ improve over random centroid initialization?**
  **Answer:** K-Means++ spreads initial centroids far apart probabilistically proportional to squared distance, yielding faster convergence and avoiding poor local optima.
- **Q2: What does PCA actually maximize?**
  **Answer:** Each successive Principal Component finds the orthogonal unit direction that captures the maximum remaining **variance** (eigenvectors of the covariance matrix).

### Practice Problems

**Problem 1:** Compute the Euclidean distance between \`(1, 2)\` and \`(4, 6)\`.

<details>
<summary>Show Hint</summary>
Use \`math.hypot(4 - 1, 6 - 2)\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
import math
print("Distance:", math.hypot(4 - 1, 6 - 2))
\`\`\`

**Output:**
\`\`\`output
Distance: 5.0
\`\`\`
</details>`,
        questions: [
          {
            prompt: 'Which type of learning operates on datasets with NO target labels?',
            options: ['Supervised learning', 'Unsupervised learning', 'Logistic regression', 'Linear regression'],
            correctOptionIndex: 1,
            explanation: 'Unsupervised methods like K-Means and PCA discover structure without labeled targets.'
          },
          {
            prompt: 'Why should features be Z-score standardized before applying PCA or K-Means?',
            options: ['Required for print()', 'Prevents large-scale features from dominating Euclidean distance and variance', 'Deletes outliers', 'Creates labels'],
            correctOptionIndex: 1,
            explanation: 'Both distance and variance are scale-dependent.'
          },
          {
            prompt: 'What happens to K-Means inertia (WCSS) as K increases up to the number of samples n?',
            options: ['Always increases', 'Monotonically decreases to 0 when K = n', 'Stays constant', 'Becomes negative'],
            correctOptionIndex: 1,
            explanation: 'With one centroid per point, distance is 0, so use Elbow or Silhouette instead of minimum inertia.'
          },
          {
            prompt: 'What do the principal components in PCA correspond to mathematically?',
            options: ['Random lines', 'Orthogonal eigenvectors of the covariance matrix ordered by largest eigenvalues', 'Cluster labels', 'Decision tree leaves'],
            correctOptionIndex: 1,
            explanation: 'Top eigenvectors capture the directions of maximum variance.'
          },
          {
            prompt: 'Which clustering algorithm handles non-spherical shapes and explicitly labels outlier noise?',
            options: ['K-Means', 'DBSCAN', 'Linear Regression', 'Naive Bayes'],
            correctOptionIndex: 1,
            explanation: 'Density-based DBSCAN discovers arbitrary-shape clusters and marks sparse points as noise.'
          }
        ]
      }
    ]
  },
  {
    levelName: 'Advanced',
    levelOrder: 3,
    levelDescription: 'Neural networks, activation functions, backpropagation, Transformers, self-attention, and RAG/MLOps.',
    chapters: [
      {
        chapterOrder: 1,
        title: 'Neural Networks, Activations & Backpropagation',
        topic: 'Deep Learning Fundamentals',
        summary: 'Understand perceptrons, ReLU/softmax activations, forward pass, chain-rule backpropagation, and overfitting controls.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'But what is a Neural Network? (Deep Learning Ch 1)',
            channel: '3Blue1Brown',
            url: 'https://www.youtube.com/watch?v=aircAruvnKk',
            duration: '19 min'
          }
        ],
        notesMarkdown: `# Neural Networks, Activations & Backpropagation

## 1. Forward Pass, Non-Linear Activations & Chain Rule

### Definition
A **Neural Network** stacks layers of weighted linear combinations followed by **non-linear activation functions** (\`ReLU\`, \`GELU\`, \`Softmax\`), and **Backpropagation** applies the calculus chain rule backwards from the loss to compute exact weight gradients.

### Detailed Theory: What, Why & How It Works
- **Why non-linear activations are mandatory:** Stacking 10 linear layers without an activation collapses mathematically into a single linear matrix multiplication! Non-linearities like \`ReLU(z) = max(0, z)\` let networks learn curves, images, and language.

| Activation | Formula | Typical Layer | Benefit |
| --- | --- | --- | --- |
| **ReLU** | \`max(0, z)\` | Hidden layers | Fast, avoids vanishing gradients for \`z > 0\` |
| **Sigmoid** | \`1 / (1 + e^-z)\` | Binary output | Outputs probability in \`(0, 1)\` |
| **Softmax** | \`e^{z_i} / sum(e^{z_j})\` | Multi-class output | Probabilities across classes summing to \`1.0\` |

### Real-Life Example
Think of a deep network reading handwritten digits like a **layered visual factory**: layer 1 spots tiny edges, layer 2 combines edges into loops and curves, and the final layer combines curves into the digit \`"8"\`.

### Syntax
\`\`\`python
relu = lambda z: max(0.0, z)
# Numerically stable softmax subtracts max(logits)
exps = [math.exp(z - max(logits)) for z in logits]
probs = [e / sum(exps) for e in exps]
\`\`\`

### Sample Program & Output
\`\`\`python
import math

def relu(z):
    return max(0.0, z)

def softmax(logits):
    m = max(logits)
    exps = [math.exp(z - m) for z in logits]
    s = sum(exps)
    return [round(e / s, 4) for e in exps]

# Tiny 2-input -> 2-hidden (ReLU) -> 2-output (Softmax) forward pass
x = [1.0, -2.0]
h = [relu(0.8 * x[0] - 0.5 * x[1] + 0.1), relu(-0.4 * x[0] + 0.6 * x[1] + 0.2)]
logits = [1.2 * h[0] - 0.3 * h[1], -0.5 * h[0] + 0.9 * h[1]]
probs = softmax(logits)

print("Hidden (ReLU):", [round(v, 2) for v in h])
print("Softmax probs:", probs, "| Sum:", round(sum(probs), 2))
\`\`\`

**Output:**
\`\`\`output
Hidden (ReLU): [1.9, 0.0]
Softmax probs: [0.9619, 0.0381] | Sum: 1.0
\`\`\`

### Line-by-Line Explanation
- **Lines 6–10:** Implements numerically stable \`softmax\` by subtracting \`max(logits)\` before \`exp()\` so huge logits never overflow to \`inf\`.
- **Lines 13–19:** Runs a complete forward pass through hidden ReLU units (\`h[1]\` clips negative \`-1.4\` to \`0.0\`) and converts logits to probabilities summing to \`1.0\`.

### Key Points to Remember
- Always subtract \`max(logits)\` before \`exp()\` in Softmax for numerical stability.
- Use **Dropout**, **Weight Decay**, **Early Stopping**, and **Batch/Layer Norm** to stabilize deep training.

### Common Mistakes
- **Initializing all neural network weights to exact \`0.0\`:** Every neuron in a layer receives identical gradients (**symmetry problem**) and learns the exact same thing! Use He/Xavier random initialization.
- **Forgetting non-linear activations:** Collapses a deep network into plain linear regression.

### Interview Questions & Answers
- **Q1: Why did ReLU largely replace Sigmoid in hidden layers of deep networks?**
  **Answer:** Sigmoid's derivative maxes out at \`0.25\` and approaches \`0\` at extremes, causing **vanishing gradients** across many layers. ReLU has derivative \`1\` for \`z > 0\`, letting gradients flow cleanly.
- **Q2: Why shouldn't all weights be initialized to zero?**
  **Answer:** Identical zero weights keep every hidden unit completely symmetric during backprop so they never specialize into distinct features.

### Practice Problems

**Problem 1:** Compute numerically stable Softmax probabilities for logits \`[2.0, 2.0, 2.0]\` (rounded to 3 decimals).

<details>
<summary>Show Hint</summary>
Equal logits produce a uniform probability distribution \`[1/3, 1/3, 1/3]\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
import math
logits = [2.0, 2.0, 2.0]
m = max(logits)
exps = [math.exp(z - m) for z in logits]
print([round(e / sum(exps), 3) for e in exps])
\`\`\`

**Output:**
\`\`\`output
[0.333, 0.333, 0.333]
\`\`\`
</details>`,
        questions: [
          {
            prompt: 'What happens if you stack 5 neural network layers with NO non-linear activation functions?',
            options: ['Learns complex curves faster', 'Collapses mathematically into a single linear transformation', 'Causes division by zero', 'Turns into K-Means'],
            correctOptionIndex: 1,
            explanation: 'A composition of linear transformations is still just one linear transformation.'
          },
          {
            prompt: 'Why is initializing every weight in a neural network to 0 a bug?',
            options: ['Zero is invalid float', 'Symmetry: all neurons in a layer get identical gradients and learn identically', 'Memory leak', 'Softmax returns 0'],
            correctOptionIndex: 1,
            explanation: 'Random initialization (He/Xavier) breaks symmetry so neurons learn distinct features.'
          },
          {
            prompt: 'Why do we subtract max(logits) inside Softmax before calling exp()?',
            options: ['Changes probabilities', 'Prevents floating-point overflow while leaving output probabilities mathematically identical', 'Makes probabilities negative', 'Removes classes'],
            correctOptionIndex: 1,
            explanation: 'Scaling numerator and denominator by exp(-m) cancels out mathematically while avoiding exp(1000) overflow.'
          },
          {
            prompt: 'What problem does ReLU help solve compared to deep Sigmoid hidden layers?',
            options: ['Vanishing gradients', 'SQL injection', 'Missing labels', 'Slow sorting'],
            correctOptionIndex: 0,
            explanation: 'ReLU keeps gradient equal to 1 for positive activations instead of shrinking by <= 0.25 per layer.'
          },
          {
            prompt: 'Which mathematical rule powers Backpropagation?',
            options: ['Pythagorean theorem', 'Calculus Chain Rule', 'Binomial theorem', 'Fermat little theorem'],
            correctOptionIndex: 1,
            explanation: 'Backpropagation propagates loss gradients layer by layer using the chain rule.'
          }
        ]
      },
      {
        chapterOrder: 2,
        title: 'Transformers, Self-Attention & Production RAG',
        topic: 'Transformers, LLMs & RAG',
        summary: 'Understand scaled dot-product attention (Q, K, V), embeddings, cosine similarity, and grounded RAG pipelines.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'Attention in Transformers, Visually Explained',
            channel: '3Blue1Brown',
            url: 'https://www.youtube.com/watch?v=eMlx5fFNoYc',
            duration: '26 min'
          }
        ],
        notesMarkdown: `# Transformers, Self-Attention & Production RAG

## 1. Scaled Dot-Product Attention & Retrieval-Augmented Generation

### Definition
**Self-Attention** lets every token in a Transformer weigh how strongly to attend to every other token using **Query (Q)**, **Key (K)**, and **Value (V)** vectors, while **RAG** grounds LLM answers by retrieving relevant passages via embedding similarity before generation.

### Detailed Theory: What, Why & How It Works

\`\`\`diagram
User Query ---> Embed Query ---> Vector Search (Cosine Similarity) ---> Top-K Chunks + Prompt ---> LLM ---> Grounded Answer
\`\`\`

- **Scaled Dot-Product Attention:** \`Attention(Q, K, V) = softmax((Q K^T) / sqrt(d_k)) V\`. Dividing by \`sqrt(d_k)\` keeps dot products from growing huge and saturating Softmax gradients!
- **Why RAG beats pure fine-tuning for fresh facts:** Fine-tuning bakes static knowledge into weights (slow & expensive to update); RAG retrieves live, citable documents at query time and sharply cuts hallucinations.

### Real-Life Example
Asking an LLM from memory is a **closed-book exam** (risk of guessing/hallucinating); **RAG** is an **open-book exam** where you first pull the exact textbook page and quote directly from it.

### Syntax
\`\`\`python
cos_sim = sum(a * b for a, b in zip(v1, v2)) / (norm(v1) * norm(v2))
\`\`\`

### Sample Program & Output
\`\`\`python
import math

def cosine_sim(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(y * y for y in b))
    return dot / (na * nb)

docs = [
    ("SQL Indexes", [0.9, 0.1, 0.0]),
    ("Python Loops", [0.1, 0.95, 0.05]),
    ("HTTP TLS", [0.0, 0.1, 0.95]),
]
query_vec = [0.15, 0.92, 0.0]

ranked = sorted(
    ((round(cosine_sim(query_vec, vec), 3), title) for title, vec in docs),
    reverse=True
)
print("Top RAG retrieval:", ranked[0])
print("All scores:", ranked)
\`\`\`

**Output:**
\`\`\`output
Top RAG retrieval: (0.997, 'Python Loops')
All scores: [(0.997, 'Python Loops'), (0.269, 'SQL Indexes'), (0.103, 'HTTP TLS')]
\`\`\`

### Line-by-Line Explanation
- **Lines 3–7:** Computes cosine similarity (\`-1\` to \`+1\`) measuring angle alignment between semantic embeddings regardless of vector length.
- **Lines 16–21:** Scores each document chunk against the query vector and retrieves \`'Python Loops'\` (\`0.997\`) cleanly at rank #1.

### Key Points to Remember
- Always validate LLM structured outputs (JSON schema), enforce **server-side API keys**, rate-limit endpoints, and provide a safe fallback message if the AI call fails.
- Watch out for **Prompt Injection** when retrieving untrusted user/web documents into RAG context.

### Common Mistakes
- **Calling LLM APIs directly from React client code:** Exposes your paid API key to every browser visitor!
- **Stuffing entire books into one giant chunk:** Dilutes retrieval relevance; chunk cleanly (e.g., 300–600 tokens with small overlap).

### Interview Questions & Answers
- **Q1: Why does Scaled Dot-Product Attention divide \`Q K^T\` by \`sqrt(d_k)\`?**
  **Answer:** As dimension \`d_k\` grows, dot-product variance grows proportionally to \`d_k\`, pushing Softmax into flat saturated regions with near-zero gradients. Dividing by \`sqrt(d_k)\` stabilizes variance to ~1.
- **Q2: Why can Transformers train much faster than RNNs?**
  **Answer:** RNNs process tokens sequentially one step at a time, whereas Self-Attention computes token interactions across the entire sequence in parallel on GPUs.

### Practice Problems

**Problem 1:** Compute scaled attention weights \`softmax([q·k1 / sqrt(2), q·k2 / sqrt(2)])\` for \`q=[1,1], k1=[1,1], k2=[1,-1]\`.

<details>
<summary>Show Hint</summary>
\`q·k1 = 2\`, \`q·k2 = 0\`, scale by \`math.sqrt(2)\`, then apply Softmax.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
import math
q, k1, k2 = [1, 1], [1, 1], [1, -1]
scores = [sum(a*b for a, b in zip(q, k)) / math.sqrt(2) for k in (k1, k2)]
exps = [math.exp(s - max(scores)) for s in scores]
weights = [round(e / sum(exps), 3) for e in exps]
print("Attention weights:", weights)
\`\`\`

**Output:**
\`\`\`output
Attention weights: [0.804, 0.196]
\`\`\`
</details>`,
        questions: [
          {
            prompt: 'Why does Transformer attention divide dot products by sqrt(d_k)?',
            options: ['To speed up JSON', 'To keep dot-product variance stable and prevent Softmax gradient saturation', 'To drop half the tokens', 'To sort embeddings'],
            correctOptionIndex: 1,
            explanation: 'Scaling by 1/sqrt(d_k) prevents large dot products from pushing Softmax into near-zero gradient regions.'
          },
          {
            prompt: 'What is the main advantage of RAG (Retrieval-Augmented Generation) for up-to-date domain knowledge?',
            options: ['Removes the need for prompts', 'Grounds responses in freshly retrieved documents without constantly retraining weights', 'Uses zero memory', 'Eliminates tokenization'],
            correctOptionIndex: 1,
            explanation: 'RAG retrieves current verifiable passages at query time and reduces hallucinations.'
          },
          {
            prompt: 'Which similarity metric measures angle alignment between two embedding vectors independently of their magnitude?',
            options: ['Cosine similarity', 'Manhattan sum', 'Bitwise XOR', 'Modulo'],
            correctOptionIndex: 0,
            explanation: 'Cosine similarity normalizes by vector L2 norms, focusing strictly on semantic direction.'
          },
          {
            prompt: 'Why are Transformers much easier to parallelize during training than classic RNNs?',
            options: ['Transformers have no weights', 'Self-attention processes all sequence positions simultaneously rather than step-by-step recurrence', 'RNNs cannot use GPUs', 'Transformers ignore token order'],
            correctOptionIndex: 1,
            explanation: 'Eliminating sequential hidden-state recurrence unlocks full GPU matrix parallelism.'
          },
          {
            prompt: 'Where should LLM API keys like GEMINI_API_KEY always be stored and called from?',
            options: ['Client-side React bundle', 'Backend server environment variables only', 'Public GitHub README', 'URL query string'],
            correctOptionIndex: 1,
            explanation: 'Secrets must remain strictly server-side and never be embedded in frontend code.'
          }
        ]
      }
    ]
  }
];
