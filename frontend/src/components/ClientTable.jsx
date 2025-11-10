const ClientTable = ({ clients, onSelect }) => {
  if (!clients?.length) {
    return <div className="empty-state">No clients yet. Add one using the form above.</div>;
  }

  return (
    <div className="table-wrapper">
      <table className="data-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Company</th>
            <th>Email</th>
            <th>Phone</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {clients.map((client) => (
            <tr key={client._id}>
              <td>{client.name}</td>
              <td>{client.companyName || '—'}</td>
              <td>{client.email || '—'}</td>
              <td>{client.phone || '—'}</td>
              <td className="table-actions">
                <button type="button" className="button button--link" onClick={() => onSelect(client)}>
                  View
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ClientTable;

