import React, { useState } from 'react'
import AddText from './AddText';
import AddLink from './AddLink';

function Interfaces() {
    const [type, setType] = useState("");

    return (
			<div>
				{type === "add-text" ? (
					<AddText state={() => setType("add-text")} />
				) : (
					<AddLink state={() => setType("add-link")} />
				)}
			</div>
		);
}

export default Interfaces