import "@stdlib/ownable";

message BuyAccess {
    requestedUnits: Int as uint32;
}

message ConsumeAccess {
    user: Address;
    unitsToConsume: Int as uint32;
}

struct AccessState {
    allowedUnits: Int as uint32;
    lastActiveTimestamp: Int as uint32;
}

contract FirstContract(
    owner: Address,
    unitPrice: Int as coins,
    registry: map<Address, AccessState>
) with Ownable {

    receive() {
        cashback(sender());
    }

    receive(message: BuyAccess) {
        let context: Context = context();
        let totalCost: Int = message.requestedUnits * self.unitPrice;
        require(context.value >= totalCost, "Insufficient payment amount sent");
        
        let currentUnits: Int = 0;
        let existingAccess: AccessState? = self.registry.get(context.sender);
        if (existingAccess != null) {
            currentUnits = existingAccess!!.allowedUnits;
        }

        let updatedAccess: AccessState = AccessState{
            allowedUnits: currentUnits + message.requestedUnits,
            lastActiveTimestamp: now()
        };

        self.registry.set(context.sender, updatedAccess);
        cashback(sender());
    }

    receive(message: ConsumeAccess) {
        let context: Context = context();
        require(context.sender == self.owner, "Access modification restricted to owner");
        
        let existingAccess: AccessState? = self.registry.get(message.user);
        require(existingAccess != null, "No access record found for user");
        
        let currentAccess: AccessState = existingAccess!!;
        require(currentAccess.allowedUnits >= message.unitsToConsume, "User does not have enough remaining units");
        
        let updatedAccess: AccessState = AccessState{
            allowedUnits: currentAccess.allowedUnits - message.unitsToConsume,
            lastActiveTimestamp: now()
        };

        self.registry.set(message.user, updatedAccess);
        cashback(sender());
    }

    get fun checkAccess(user: Address): AccessState? {
        return self.registry.get(user);
    }
}