# 05 - Logistics & Distribution

## Automation Protocol (The "Heartbeat")
While the app is open, a `setInterval` (The Heartbeat) checks the `pme_queue` for:
- `status === 'READY'`
- `scheduled_time <= Date.now()`

## Dispatch Logic
1. **Validation**: Check if `apiConnected` state is true.
2. **Payload Construction**:
   ```json
   {
     "node_id": "123",
     "platform": "X",
     "content": "...",
     "media_url": "...",
     "timestamp": "ISO-DATE"
   }
   ```
3. **Transmission**: `POST` to the configured Webhook URL in Settings.
4. **Finalization**: Update node status to `SENT`.

## Safety Constraints
- **Reddit Ghost Mode**: Hard-coded constraint that prevents automated posting to Reddit. Instead, displays a "Copy for Reddit" UI to avoid platform bans.
- **Human Review Toggle**: A global setting that prevents `DRAFT` posts from ever hitting the `READY` state without manual approval.