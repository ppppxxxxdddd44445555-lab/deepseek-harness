# Supplier MOQ & Lead-Time Constraints in Restock Qty

Statistical restock quantity is only a **demand-side recommendation**.<br>
Final ship quantity must respect supplier and logistics constraints.

## Constraint Types

| Constraint | Symbol | Meaning |
|------------|--------|---------|
| Minimum order quantity | MOQ | Smallest units (or cartons) supplier will accept |
| Order multiple / batch size | Mult | Must order in packs of Mult (carton, case, container layer) |
| Maximum order quantity | MaxQ | Supplier capacity or cash/risk cap this cycle |
| Fixed lead time | LT | Agreed production + transit + FBA receiving estimate |
| Lead-time variability | σ_LT | Historical spread; feeds safety stock |
| Cutoff / ship window | — | Latest factory exit date to hit a needed arrival week |
| Payment terms | — | Affects cash peak, not unit math directly (see storage-optimization.md) |

## Adjustment Pipeline

Start from unconstrained recommendation \( Q^* \) (from target cover or ROP logic), then:

```
1. Q = max(Q*, 0)
2. If Q > 0 and Q < MOQ:
     - either raise to MOQ (if economics still OK)
     - or defer order / combine with next cycle / switch supplier
3. Round up to next multiple of Mult (carton/case)
4. Cap at MaxQ if set
5. Re-check aged risk, cash, and H(Q)/L(Q) after adjustment
```

### Pseudocode

```
Q_star = recommended unconstrained units
if Q_star <= 0:
    return 0

Q = Q_star
if Q < MOQ:
    if accept_moq_raise(Q, MOQ):   # margin, age risk, cash OK
        Q = MOQ
    else:
        return 0                  # defer

if Mult > 1:
    Q = ceil(Q / Mult) * Mult

if MaxQ is set:
    Q = min(Q, MaxQ)

return Q
```

## When Raising to MOQ Is Acceptable

Raise only if **all** roughly hold:

- Extra units still sell within aged threshold at expected velocity<br>
- Extra holding cost H(ΔQ) is acceptable vs margin<br>
- Cash peak still tolerable<br>
- SKU is not a failing TEST-phase new ASIN<br>

Otherwise **defer** rather than buy dead stock to satisfy MOQ.

## Lead Time in Planning

- Use **expected LT** (PO placed → sellable in FC), including Amazon receiving<br>
- Feed **σ_LT** into safety stock when variability is material<br>
- If supplier quotes improve/worsen, update LT before recalculating ROP<br>
- For split inbound: each tranche can have its own LT and arrival week<br>

### Late supplier risk

If factory is likely late:

- Increase effective LT or σ_LT<br>
- Or pull arrival target earlier (order sooner)<br>
- Or split: smaller early tranche + later balance<br>

## Interaction with New ASIN Ramp

- TEST phase: MOQ may force a larger first buy than ideal — treat excess as explicit test risk budget<br>
- If MOQ >> test budget, renegotiate sample MOQ, shared container, or do not launch<br>
- LEARN/SCALE: normal MOQ rounding applies once velocity is proven<br>

## Interaction with Weekly Plan Output

Record in plan notes / columns when possible:

- `moq`, `order_multiple`, `max_qty`<br>
- `qty_unconstrained` vs `qty_final`<br>
- Reason if deferred due to MOQ economics<br>

## Planner Checks Before Confirming PO

1. Unconstrained Q* from forecast + cover policy<br>
2. Apply MOQ / multiple / max<br>
3. Recompute days of cover and age exposure with final Q<br>
4. Run H(Q)/L(Q) if cost data exists<br>
5. Confirm cash timing under payment terms<br>
6. Only then lock supplier PO<br>

## Principle

> Constraints change **quantity and timing**, not the demand truth.<br>
> Never let MOQ silently create aged inventory without an explicit accept/defer decision.
