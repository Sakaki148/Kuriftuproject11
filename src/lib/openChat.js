/** Opens the floating Kuriftu chat widget (listened to in ChatWidget.jsx). */
export function openKuriftuChat() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('kuriftu-open-chat'))
  }
}
